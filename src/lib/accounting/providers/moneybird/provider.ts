import 'server-only';

import type { TaxCodeCatalog } from '~/lib/accounting/core/tax-code';
import type { Booking } from '~/lib/accounting/core/types';
import type { DateBounds } from '~/lib/accounting/providers/date-filter';
import type { InvoiceResourceBase } from '~/lib/accounting/providers/moneybird/resources';
import type { MoneybirdInvoice } from '~/lib/accounting/providers/moneybird/schemas';
import type {
    AccountingProvider,
    ListMutationsOptions,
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
import { EUR_CODE } from '~/lib/accounting/core/currency';
import { IsoDate } from '~/lib/accounting/core/date';
import { ExplainedError, reasonOf } from '~/lib/accounting/core/ExplainedError';
import { MutationKind } from '~/lib/accounting/core/MutationKind';
import {
    isRefusedByProvider,
    RateLimitError,
} from '~/lib/accounting/core/provider-error';
import { DateFilter } from '~/lib/accounting/providers/date-filter';
import {
    invoicePayload,
    isPurchaseInvoice,
    paymentPayload,
} from '~/lib/accounting/providers/moneybird/booking';
import { MoneybirdClient } from '~/lib/accounting/providers/moneybird/client';
import { MoneybirdContactResolver } from '~/lib/accounting/providers/moneybird/contact-resolver';
import { MoneybirdTaxCodeCatalog } from '~/lib/accounting/providers/moneybird/enums';
import { InvoiceFilter } from '~/lib/accounting/providers/moneybird/invoice-filter';
import { MoneybirdPage } from '~/lib/accounting/providers/moneybird/page';
import {
    ContactsResource,
    ExternalSalesInvoicesResource,
    LedgerAccountsResource,
    PurchaseInvoicesResource,
    TaxRatesResource,
} from '~/lib/accounting/providers/moneybird/resources';
import { MutationSource } from '~/lib/accounting/providers/moneybird/schemas';
import {
    MutationHistoryCoverage,
    newestMutationFirst,
    ProviderRegistry,
    ProviderSessionBase,
} from '~/lib/accounting/providers/provider';
import { errorText } from '~/lib/i18n/ErrorText';

interface SourcedInvoice {
    readonly invoice: MoneybirdInvoice;
    readonly source: MutationSource;
}

export class MoneybirdSession extends ProviderSessionBase {
    private readonly contactResolver: MoneybirdContactResolver;
    private readonly externalSalesInvoices: ExternalSalesInvoicesResource;
    private knownInvoices: null | Promise<SourcedInvoice[]> = null;
    private readonly ledgerAccounts: LedgerAccountsResource;
    private readonly purchaseInvoices: PurchaseInvoicesResource;
    private taxCodeCatalog: null | Promise<MoneybirdTaxCodeCatalog> = null;
    private readonly taxRates: TaxRatesResource;
    private readonly unconfirmed = new Set<string>();

    constructor(client: MoneybirdClient) {
        super();
        this.ledgerAccounts = new LedgerAccountsResource(client);
        this.taxRates = new TaxRatesResource(client);
        this.purchaseInvoices = new PurchaseInvoicesResource(client);
        this.externalSalesInvoices = new ExternalSalesInvoicesResource(client);
        this.contactResolver = new MoneybirdContactResolver(
            new ContactsResource(client),
        );
    }

    private allInvoices({ txnId }: Booking): Promise<SourcedInvoice[]> {
        if (this.unconfirmed.delete(txnId)) this.knownInvoices = null;
        this.knownInvoices ??= lookedUp(() => this.invoicesWithin({}));
        return this.knownInvoices;
    }

    private async createdInvoice(
        resource: InvoiceResourceBase,
        booking: Booking,
        attempt: PostingAttempt,
    ): Promise<MoneybirdInvoice> {
        await attempt.assertMayCreate();
        const contactId = await this.contactFor(booking);
        attempt.assertMaySend();
        try {
            return await resource.create(invoicePayload(booking, contactId));
        } catch (error) {
            this.unconfirmed.add(booking.txnId);
            throw error;
        }
    }

    private async contactFor(booking: Booking): Promise<string> {
        try {
            return await this.contactResolver.resolve(booking.counterpartName);
        } catch (error) {
            if (error instanceof RateLimitError) throw error;
            throw new HeldBookingError(
                errorText('accounting.posting.contactFailed', {
                    reason: reasonOf(error),
                }),
                { cause: error },
            );
        }
    }

    private async pay(
        resource: InvoiceResourceBase,
        invoice: MoneybirdInvoice,
        booking: Booking,
        attempt: PostingAttempt,
    ): Promise<null | string> {
        let hasSent = false;
        try {
            attempt.assertMaySend();
            hasSent = true;
            return await resource.createPayment(
                invoice.id,
                paymentPayload(booking),
            );
        } catch (error) {
            this.unconfirmed.add(booking.txnId);
            const reason = errorText('accounting.posting.paymentUnconfirmed', {
                invoiceId: invoice.id,
                reason: reasonOf(error),
            });
            throw hasSent && !isRefusedByProvider(error)
                ? new ExplainedError(reason, { cause: error })
                : new HeldBookingError(reason, { cause: error, isThere: true });
        }
    }

    private async recheck(
        resource: InvoiceResourceBase,
        { id }: MoneybirdInvoice,
        booking: Booking,
    ): Promise<MoneybirdInvoice> {
        const { date } = booking;
        const filter = InvoiceFilter.within({ from: date, to: date });
        try {
            const sameDay = await lookedUp(() =>
                this.everyPage((page) => resource.list(filter, page)),
            );
            const listed = onlyMatch(
                sameDay.filter(({ reference }) => reference === booking.txnId),
                booking,
                (invoice) => invoice.id,
            );
            if (listed?.id === id) return listed;
            throw new HeldBookingError(
                listed === null
                    ? errorText('accounting.posting.notListedYet')
                    : errorText('accounting.posting.lateSecond', {
                          ids: `${listed.id}, ${id}`,
                          txnId: booking.txnId,
                      }),
                { isThere: listed !== null },
            );
        } catch (error) {
            if (error instanceof HeldBookingError && error.isThere) throw error;
            throw new HeldBookingError(
                errorText('accounting.posting.recheckFailed', {
                    invoiceId: id,
                    reason: reasonOf(error),
                }),
                { cause: error, isThere: true },
            );
        }
    }

    private everyPage<T>(
        fetchPage: (page: MoneybirdPage) => Promise<T[]>,
    ): Promise<T[]> {
        return this.paginate(
            (offset) => fetchPage(MoneybirdPage.atOffset(offset)),
            MoneybirdPage.maximumSize,
        );
    }

    private async invoicesWithin(
        bounds: DateBounds,
    ): Promise<SourcedInvoice[]> {
        const filter = InvoiceFilter.within(bounds);
        const [purchases, sales] = await Promise.all([
            this.everyPage((page) => this.purchaseInvoices.list(filter, page)),
            this.everyPage((page) =>
                this.externalSalesInvoices.list(filter, page),
            ),
        ]);
        return [
            ...purchases.map((invoice) => ({
                invoice,
                source: MutationSource.PurchaseInvoice,
            })),
            ...sales.map((invoice) => ({
                invoice,
                source: MutationSource.ExternalSalesInvoice,
            })),
        ].filter(({ invoice }) => isWithin(invoice.date, bounds));
    }

    private async mutationsWithin(
        bounds: DateBounds,
    ): Promise<ProviderMutation[]> {
        const invoices = await this.invoicesWithin(bounds);
        return invoices
            .map((sourced) => adaptInvoice(sourced))
            .filter((mutation) => mutation !== null);
    }

    close(): Promise<void> {
        return Promise.resolve();
    }

    countMutations(): Promise<null | number> {
        return Promise.resolve(null);
    }

    async latestMutationDate(): Promise<null | string> {
        const newest = await this.collectNewestFirst(
            { to: IsoDate.today() },
            1,
            (slice) => this.invoicesWithin(slice),
        );
        return (
            newest
                .map(({ invoice }) => invoice.date)
                .toSorted((a, b) => a.localeCompare(b))
                .at(-1) ?? null
        );
    }

    async listAllMutations(): Promise<ProviderMutationHistory> {
        const invoices = await this.invoicesWithin({});
        return {
            coverage: MutationHistoryCoverage.Invoices,
            mutations: invoices.map(({ invoice, source }) => ({
                ...invoiceHeader(invoice),
                kind: INVOICE_KIND[source],
            })),
        };
    }

    async listLedgers(
        options: { category?: string } = {},
    ): Promise<ProviderLedger[]> {
        const all = await this.ledgerAccounts.list();
        const adapted = all.map((ledger) => ({
            category: ledger.accountType,
            code: ledger.rgsCode ?? ledger.id,
            description: ledger.name,
            externalId: ledger.id,
            group: null,
        }));
        return options.category
            ? adapted.filter((l) => l.category === options.category)
            : adapted;
    }

    async listMutations(
        options: ListMutationsOptions,
    ): Promise<ProviderMutation[]> {
        const offset = options.offset ?? 0;
        const found = await this.collectNewestFirst(
            DateFilter.boundsOf(options),
            offset + options.limit,
            (slice) => this.mutationsWithin(slice),
        );
        return found
            .toSorted(newestMutationFirst)
            .slice(offset, offset + options.limit);
    }

    async postBooking(
        booking: Booking,
        attempt: PostingAttempt,
    ): Promise<PostBookingResult> {
        const isPurchase = isPurchaseInvoice(booking);
        const source = isPurchase
            ? MutationSource.PurchaseInvoice
            : MutationSource.ExternalSalesInvoice;
        const resource = isPurchase
            ? this.purchaseInvoices
            : this.externalSalesInvoices;
        const existing = postedInvoice(
            await this.allInvoices(booking),
            booking,
            source,
        );
        const invoice =
            existing ?? (await this.createdInvoice(resource, booking, attempt));
        if (existing === null && attempt.isResend) {
            await this.recheck(resource, invoice, booking);
        }
        if (invoice.paymentIds.length === 0) {
            const paymentId = await this.pay(
                resource,
                invoice,
                booking,
                attempt,
            );
            if (attempt.isResend) {
                const paid = await this.recheck(resource, invoice, booking);
                assertOnlyPayment(paid, paymentId);
            }
        }
        return { externalId: invoice.id };
    }

    async taxCodes(): Promise<TaxCodeCatalog> {
        this.taxCodeCatalog ??= (async () => {
            const rates = await this.everyPage((page) =>
                this.taxRates.list(page),
            );
            return new MoneybirdTaxCodeCatalog(rates);
        })();
        return this.taxCodeCatalog;
    }
}

const INVOICE_KIND: Readonly<Record<MutationSource, MutationKind>> = {
    [MutationSource.ExternalSalesInvoice]: MutationKind.InvoiceSent,
    [MutationSource.PurchaseInvoice]: MutationKind.InvoiceReceived,
};

function adaptInvoice({
    invoice,
    source,
}: SourcedInvoice): null | ProviderMutation {
    const { ledgerId, ...header } = invoiceHeader(invoice);
    return ledgerId
        ? {
              ...header,
              description: invoice.reference,
              ledgerId,
              paymentReference: invoice.reference,
              rows: invoice.details.map((detail) => ({
                  amount: detail.price,
                  description: detail.description,
                  ledgerId: detail.ledgerAccountId,
                  vatCode: detail.taxRateId,
              })),
              type: source,
          }
        : null;
}

function assertOnlyPayment(
    { id, paymentIds }: MoneybirdInvoice,
    ownId: null | string,
): void {
    const isOwnListed = ownId === null || paymentIds.includes(ownId);
    if (isOwnListed && paymentIds.length === 1) return;
    const count = Math.max(2, paymentIds.length);
    throw new HeldBookingError(
        paymentIds.length === 0
            ? errorText('accounting.posting.paymentNotListedYet', {
                  invoiceId: id,
              })
            : errorText('accounting.posting.extraPayments', {
                  count: String(count),
                  invoiceId: id,
              }),
        { isThere: true },
    );
}

function invoiceHeader(invoice: MoneybirdInvoice) {
    return {
        amount:
            invoice.currency === EUR_CODE ? invoice.totalPriceInclTax : null,
        date: invoice.date,
        externalId: invoice.id,
        ledgerId: invoice.details[0]?.ledgerAccountId ?? null,
    };
}

function isWithin(date: string, { from, to }: DateBounds): boolean {
    return (
        (from === undefined || date >= from) && (to === undefined || date <= to)
    );
}

function postedInvoice(
    invoices: readonly SourcedInvoice[],
    booking: Booking,
    source: MutationSource,
): MoneybirdInvoice | null {
    const existing = onlyMatch(
        invoices.filter(({ invoice }) => invoice.reference === booking.txnId),
        booking,
        ({ invoice }) => invoice.id,
    );
    if (existing === null) return null;
    const { invoice } = existing;
    if (existing.source !== source) {
        throw new HeldBookingError(
            errorText('accounting.posting.otherInvoiceType', {
                invoiceId: invoice.id,
                txnId: booking.txnId,
            }),
            { isThere: true },
        );
    }
    if (invoice.paymentIds.length > 1) {
        throw new HeldBookingError(
            errorText('accounting.posting.extraPayments', {
                count: String(invoice.paymentIds.length),
                invoiceId: invoice.id,
            }),
            { isThere: true },
        );
    }
    return invoice;
}

export const moneybirdProvider: AccountingProvider = {
    id: 'moneybird',
    label: 'Moneybird',
    async openSession(options: OpenSessionOptions): Promise<MoneybirdSession> {
        const administrationId =
            typeof options.meta?.administrationId === 'string'
                ? options.meta.administrationId
                : '';
        const client = new MoneybirdClient(options.secret, administrationId);
        return new MoneybirdSession(client);
    },
};

{
    ProviderRegistry.instance().register(moneybirdProvider);
}
