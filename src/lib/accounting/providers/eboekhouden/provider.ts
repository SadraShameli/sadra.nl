import 'server-only';

import type { ExternalId } from '~/lib/accounting/core/ids';
import type { TaxCodeCatalog } from '~/lib/accounting/core/tax-code';
import type { Booking } from '~/lib/accounting/core/types';
import type { DateBounds } from '~/lib/accounting/providers/date-filter';
import type {
    LedgerResponse,
    MutationResponse,
} from '~/lib/accounting/providers/eboekhouden/schemas';
import type {
    AccountingProvider,
    ListMutationsOptions,
    MutationDateRange,
    OpenSessionOptions,
    PostBookingResult,
    PostingAttempt,
    ProviderLedger,
    ProviderMutation,
    ProviderMutationHistory,
} from '~/lib/accounting/providers/provider';

import {
    HeldBookingError,
    lookedUp,
    onlyMatch,
} from '~/lib/accounting/core/BookingLookup';
import {
    bookingKey,
    isMutationOf,
    shortPaymentReference,
} from '~/lib/accounting/core/BookingReference';
import { IsoDate } from '~/lib/accounting/core/date';
import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import {
    type LedgerMovement,
    LedgerMovementCategory,
} from '~/lib/accounting/core/LedgerMovement';
import { MutationKind } from '~/lib/accounting/core/MutationKind';
import { DateFilter } from '~/lib/accounting/providers/date-filter';
import { bookingToMutationPayload } from '~/lib/accounting/providers/eboekhouden/booking';
import { EBoekhoudenClient } from '~/lib/accounting/providers/eboekhouden/client';
import {
    eboekhoudenTaxCodes,
    LedgerCategory,
    MUTATION_TYPE_LABEL,
    mutationTypeSchema,
} from '~/lib/accounting/providers/eboekhouden/enums';
import { isKnownPaymentReference } from '~/lib/accounting/providers/eboekhouden/errors';
import {
    AdministrationsResource,
    CostCentersResource,
    LedgersResource,
    MutationsResource,
    RelationsResource,
    SessionsResource,
} from '~/lib/accounting/providers/eboekhouden/resources';
import {
    MutationHistoryCoverage,
    newestMutationFirst,
    ProviderRegistry,
    ProviderSessionBase,
} from '~/lib/accounting/providers/provider';
import { errorText } from '~/lib/i18n/ErrorText';

const MUTATION_PAGE_SIZE = 2000;
const DETAIL_BATCH_SIZE = 6;
const DESCRIPTION_MATCH_LIMIT = 25;
const MOVEMENT_CATEGORIES: Partial<Record<string, LedgerMovementCategory>> = {
    [LedgerCategory.Af]: LedgerMovementCategory.Vat,
    [LedgerCategory.Af6]: LedgerMovementCategory.Vat,
    [LedgerCategory.Af19]: LedgerMovementCategory.Vat,
    [LedgerCategory.AfOverig]: LedgerMovementCategory.Vat,
    [LedgerCategory.Btwrc]: LedgerMovementCategory.Vat,
    [LedgerCategory.Fin]: LedgerMovementCategory.Cash,
    [LedgerCategory.Voor]: LedgerMovementCategory.Vat,
    [LedgerCategory.Vw]: LedgerMovementCategory.ProfitLoss,
};

export const adaptLedger = (ledger: LedgerResponse): ProviderLedger => ({
    category: ledger.category,
    code: ledger.code,
    description: ledger.description,
    externalId: ledger.id,
    group: ledger.group ?? null,
});

const mutationHeader = (m: MutationResponse) => ({
    amount: m.amount ?? null,
    date: m.date,
    externalId: m.id,
    ledgerId: m.ledgerId,
});

export const adaptMutation = (m: MutationResponse): ProviderMutation => ({
    ...mutationHeader(m),
    description: m.description ?? null,
    paymentReference: m.paymentReference ?? null,
    rows: m.rows.map((r) => ({
        amount: r.amount,
        description: r.description ?? null,
        ledgerId: r.ledgerId ?? null,
        vatCode: r.vatCode ?? null,
    })),
    type: m.type,
});

type MutationDetails = Map<ExternalId, ProviderMutation>;

interface SharedSession {
    holders: number;
    readonly session: Promise<EBoekhoudenSession>;
}

class DuplicateMutationPageError extends ExplainedError {
    constructor() {
        super(errorText('accounting.duplicateMutationPages'));
    }
}

class EBoekhoudenSession extends ProviderSessionBase {
    readonly administrations: AdministrationsResource;
    readonly costCenters: CostCentersResource;
    readonly ledgers: LedgersResource;
    readonly mutations: MutationsResource;
    readonly relations: RelationsResource;
    readonly sessions: SessionsResource;

    constructor(client: EBoekhoudenClient) {
        super();
        this.sessions = new SessionsResource(client);
        this.administrations = new AdministrationsResource(client);
        this.costCenters = new CostCentersResource(client);
        this.ledgers = new LedgersResource(client);
        this.mutations = new MutationsResource(client);
        this.relations = new RelationsResource(client);
    }

    private async detailOf(
        id: ExternalId,
        details: MutationDetails,
    ): Promise<ProviderMutation> {
        const known = details.get(id);
        if (known !== undefined) return known;
        const mutation = adaptMutation(await this.mutations.get(id));
        details.set(id, mutation);
        return mutation;
    }

    private async mutationsWithin(
        bounds: DateBounds,
    ): Promise<MutationResponse[]> {
        const date = DateFilter.between(bounds);
        const seen = new Set<ExternalId>();
        return this.paginate(async (offset) => {
            const page = await this.mutations.list({
                date,
                limit: MUTATION_PAGE_SIZE,
                offset,
            });
            for (const { id } of page) {
                if (seen.has(id)) throw new DuplicateMutationPageError();
                seen.add(id);
            }
            return page;
        }, MUTATION_PAGE_SIZE);
    }

    private async newestMutations(
        bounds: DateBounds,
        atLeast: number,
    ): Promise<ProviderMutation[]> {
        const found = await this.collectNewestFirst(bounds, atLeast, (slice) =>
            this.mutationsWithin(slice),
        );
        return found
            .map((mutation) => adaptMutation(mutation))
            .toSorted(newestMutationFirst);
    }

    private async withRows(
        page: readonly ProviderMutation[],
        details: MutationDetails,
    ): Promise<ProviderMutation[]> {
        const detailed: ProviderMutation[] = [];
        for (let start = 0; start < page.length; start += DETAIL_BATCH_SIZE) {
            const batch = page.slice(start, start + DETAIL_BATCH_SIZE);
            detailed.push(
                ...(await Promise.all(
                    batch.map(({ externalId }) =>
                        this.detailOf(externalId, details),
                    ),
                )),
            );
        }
        return detailed;
    }

    async allMutationsDescribing(
        text: string,
        details: MutationDetails,
    ): Promise<ProviderMutation[]> {
        const mutations = await this.mutations.list({
            describing: text,
            limit: DESCRIPTION_MATCH_LIMIT,
        });
        if (mutations.length >= DESCRIPTION_MATCH_LIMIT) {
            throw new ExplainedError(
                errorText('accounting.posting.searchTooWide', {
                    count: String(mutations.length),
                    text,
                }),
            );
        }
        return this.withRows(
            mutations.map((m) => adaptMutation(m)),
            details,
        );
    }

    async close(): Promise<void> {
        await this.sessions.close();
    }

    async countMutations(range: MutationDateRange): Promise<null | number> {
        const mutations = await this.mutationsWithin(
            DateFilter.boundsOf(range),
        );
        return mutations.length;
    }

    async latestMutationDate(): Promise<null | string> {
        const [latest] = await this.newestMutations({ to: IsoDate.today() }, 1);
        return latest?.date ?? null;
    }

    async listAllMutations(): Promise<ProviderMutationHistory> {
        const mutations = await this.mutationsWithin({});
        return {
            coverage: MutationHistoryCoverage.AllMutations,
            mutations: mutations.map((mutation) => {
                const type = mutationTypeSchema.safeParse(mutation.type);
                return {
                    ...mutationHeader(mutation),
                    kind: type.success
                        ? MUTATION_TYPE_LABEL[type.data]
                        : MutationKind.Other,
                };
            }),
        };
    }

    async listLedgerMovements(
        range: Required<MutationDateRange>,
        signal?: AbortSignal,
    ): Promise<LedgerMovement[]> {
        const movements = await this.ledgers.listMovements(range, signal);
        return movements.map(({ balance, code, type }) => ({
            balance,
            category: MOVEMENT_CATEGORIES[type] ?? LedgerMovementCategory.Other,
            code,
        }));
    }

    async listLedgers(
        options: { category?: string } = {},
    ): Promise<ProviderLedger[]> {
        const PAGE = 500;
        const all = await this.paginate(
            (offset) => this.ledgers.list({ limit: PAGE, offset }),
            PAGE,
        );
        const adapted = all.map((l) => adaptLedger(l));
        return options.category
            ? adapted.filter((l) => l.category === options.category)
            : adapted;
    }

    async listMutations(
        options: ListMutationsOptions,
        details: MutationDetails = new Map(),
    ): Promise<ProviderMutation[]> {
        const offset = options.offset ?? 0;
        const newest = await this.newestMutations(
            DateFilter.boundsOf(options),
            offset + options.limit,
        );
        const page = newest.slice(offset, offset + options.limit);
        return options.includeRows === true
            ? this.withRows(page, details)
            : page;
    }

    async postBooking(
        booking: Booking,
        attempt: PostingAttempt,
    ): Promise<PostBookingResult> {
        await attempt.assertMayCreate();
        attempt.assertMaySend();
        const created = await this.mutations.create(
            bookingToMutationPayload(booking),
        );
        return { externalId: created.id };
    }

    async taxCodes(): Promise<TaxCodeCatalog> {
        return eboekhoudenTaxCodes;
    }
}

class EBoekhoudenSessionLease extends ProviderSessionBase {
    private isReleased = false;

    private readonly details: MutationDetails = new Map();

    constructor(
        private readonly session: EBoekhoudenSession,
        private readonly release: () => Promise<void>,
    ) {
        super();
    }

    private async postedMutation(
        booking: Booking,
    ): Promise<null | ProviderMutation> {
        const found = new Map<ExternalId, ProviderMutation>();
        const searches = new Set([booking.txnId, bookingKey(booking)]);
        for (const text of searches) {
            const mutations = await lookedUp(() =>
                this.session.allMutationsDescribing(text, this.details),
            );
            for (const mutation of mutations) {
                if (isMutationOf(mutation, booking)) {
                    found.set(mutation.externalId, mutation);
                }
            }
        }
        return onlyMatch(
            found.values().toArray(),
            booking,
            (mutation) => mutation.externalId,
        );
    }

    async close(): Promise<void> {
        if (this.isReleased) return;
        this.isReleased = true;
        await this.release();
    }

    countMutations(range: MutationDateRange): Promise<null | number> {
        return this.session.countMutations(range);
    }

    latestMutationDate(): Promise<null | string> {
        return this.session.latestMutationDate();
    }

    listAllMutations(): Promise<ProviderMutationHistory> {
        return this.session.listAllMutations();
    }

    listLedgerMovements(
        range: Required<MutationDateRange>,
        signal?: AbortSignal,
    ): Promise<LedgerMovement[]> {
        return this.session.listLedgerMovements(range, signal);
    }

    listLedgers(options?: { category?: string }): Promise<ProviderLedger[]> {
        return this.session.listLedgers(options);
    }

    listMutations(options: ListMutationsOptions): Promise<ProviderMutation[]> {
        return this.session.listMutations(options, this.details);
    }

    async postBooking(
        booking: Booking,
        attempt: PostingAttempt,
    ): Promise<PostBookingResult> {
        const existing = await this.postedMutation(booking);
        if (existing !== null) return { externalId: existing.externalId };
        try {
            return await this.session.postBooking(booking, attempt);
        } catch (error) {
            if (!isKnownPaymentReference(error)) throw error;
            const arrived = await this.postedMutation(booking);
            if (arrived !== null) return { externalId: arrived.externalId };
            throw new HeldBookingError(knownReferenceText(booking), {
                cause: error,
                isThere: true,
            });
        }
    }

    taxCodes(): Promise<TaxCodeCatalog> {
        return this.session.taxCodes();
    }
}

class SharedSessionPool {
    private readonly closing = new Map<string, Promise<void>>();
    private readonly open = new Map<string, SharedSession>();

    private async release(key: string, shared: SharedSession): Promise<void> {
        shared.holders -= 1;
        if (shared.holders > 0) return;
        if (this.open.get(key) === shared) this.open.delete(key);
        const closed = closeShared(shared);
        const settled = settle(closed);
        this.closing.set(key, settled);
        try {
            await closed;
        } finally {
            if (this.closing.get(key) === settled) this.closing.delete(key);
        }
    }

    private start(
        key: string,
        openSession: () => Promise<EBoekhoudenSession>,
    ): SharedSession {
        const shared: SharedSession = { holders: 0, session: openSession() };
        this.open.set(key, shared);
        return shared;
    }

    async acquire(
        key: string,
        openSession: () => Promise<EBoekhoudenSession>,
    ): Promise<EBoekhoudenSessionLease> {
        await this.closing.get(key);
        const shared = this.open.get(key) ?? this.start(key, openSession);
        shared.holders += 1;
        try {
            const session = await shared.session;
            return new EBoekhoudenSessionLease(session, () =>
                this.release(key, shared),
            );
        } catch (error) {
            shared.holders -= 1;
            if (this.open.get(key) === shared) this.open.delete(key);
            throw error;
        }
    }
}

async function closeShared(shared: SharedSession): Promise<void> {
    const session = await shared.session;
    await session.close();
}

function knownReferenceText(booking: Booking): string {
    const reference = shortPaymentReference(booking);
    return reference === booking.txnId
        ? errorText('accounting.posting.knownReference')
        : errorText('accounting.posting.knownReferenceStart', {
              length: String(reference.length),
          });
}

async function settle(closing: Promise<void>): Promise<void> {
    try {
        await closing;
    } catch (error) {
        if (!(error instanceof Error)) throw error;
    }
}

const SHARED_SESSIONS = new SharedSessionPool();
const DEFAULT_SOURCE = 'sadranl';

export const eboekhoudenProvider: AccountingProvider = {
    id: 'eboekhouden',
    label: 'eBoekhouden',
    async openSession(
        options: OpenSessionOptions,
    ): Promise<EBoekhoudenSessionLease> {
        const source =
            typeof options.meta?.source === 'string'
                ? options.meta.source
                : DEFAULT_SOURCE;
        return SHARED_SESSIONS.acquire(
            JSON.stringify([source, options.secret]),
            async () => {
                const client = new EBoekhoudenClient(options.secret, {
                    source,
                });
                await client.openSession();
                return new EBoekhoudenSession(client);
            },
        );
    },
};

{
    ProviderRegistry.instance().register(eboekhoudenProvider);
}
