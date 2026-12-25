import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
    AccountingProvider,
    OpenSessionOptions,
    PostBookingResult,
    ProviderMutation,
    ProviderSession,
} from '~/lib/accounting/providers/provider';
import type { ImportEvent } from '~/lib/accounting/runner';
import type { AccountingRun } from '~/lib/accounting/runs/repo';
import type { RunFailure, RunOutcome } from '~/lib/accounting/runs/types';

import { RequestPurpose } from '~/lib/accounting/core/answerText';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import {
    CredentialId,
    ExternalId,
    LedgerId,
    RunId,
    UserId,
} from '~/lib/accounting/core/ids';
import { MoneybirdApiError } from '~/lib/accounting/providers/moneybird/errors';
import {
    MutationHistoryCoverage,
    ProviderRegistry,
} from '~/lib/accounting/providers/provider';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

const store = vi.hoisted(() => {
    const runs = new Map<string, AccountingRun>();
    return {
        failingFinishes: { remaining: 0 },
        failingSaves: { remaining: 0 },
        runs,
        stored: (id: string, userId: string): AccountingRun | null => {
            const run = runs.get(id);
            return run?.userId === userId ? run : null;
        },
    };
});

vi.mock('~/lib/accounting/runs/repo', () => {
    const { stored } = store;
    return {
        accountingRunRepo: {
            async claimForPosting(
                id: string,
                userId: string,
            ): Promise<AccountingRun | null> {
                await Promise.resolve();
                const run = stored(id, userId);
                if (run === null || run.status === 'posting') return null;
                const claimed = { ...run, status: 'posting' as const };
                store.runs.set(id, claimed);
                return claimed;
            },
            async finishPosting(
                id: string,
                userId: string,
                outcomes: Record<string, RunOutcome>,
                failure: null | RunFailure,
            ) {
                await Promise.resolve();
                if (store.failingFinishes.remaining > 0) {
                    store.failingFinishes.remaining -= 1;
                    throw new Error('Connection terminated');
                }
                const run = stored(id, userId);
                if (run === null) return;
                const merged = { ...run.outcomes, ...outcomes };
                const posted = run.bookings.filter(
                    ({ txnId }) => merged[txnId]?.status === 'posted',
                );
                const unfinished = posted.length > 0 ? 'partial' : 'failed';
                store.runs.set(id, {
                    ...run,
                    errorMessage: failure?.error ?? null,
                    outcomes: merged,
                    status:
                        posted.length === run.bookings.length
                            ? 'posted'
                            : unfinished,
                    summary: run.summary && {
                        ...run.summary,
                        errorText: failure?.errorText,
                    },
                });
            },
            async get(id: string, userId: string) {
                await Promise.resolve();
                return stored(id, userId);
            },
            async recordOutcome(
                id: string,
                userId: string,
                txnId: string,
                outcome: RunOutcome,
            ) {
                await Promise.resolve();
                if (store.failingSaves.remaining > 0) {
                    store.failingSaves.remaining -= 1;
                    throw new Error('Connection terminated');
                }
                const run = stored(id, userId);
                if (run === null) return;
                store.runs.set(id, {
                    ...run,
                    outcomes: { ...run.outcomes, [txnId]: outcome },
                });
            },
        },
    };
});

const warn = vi.hoisted(() =>
    vi.fn<(message: string, fields: object) => void>(),
);
vi.mock('~/lib/observability/logger', () => ({
    captureError: vi.fn(),
    logger: { warn },
}));

const { runPush } = await import('~/lib/accounting/runner');

const DUPLICATE_IN_ENGLISH =
    'Not posted to Moneybird in this attempt. Possible duplicate: entry 77 on 3 Jan 2026 has the same amount and ledger account.';
const DUPLICATE_IN_DUTCH =
    'Deze keer niet geboekt in Moneybird. Mogelijk dubbel: mutatie 77 op 3 jan 2026 heeft hetzelfde bedrag en dezelfde grootboekrekening.';
const inDutch = errorTextIn(Locale.Dutch);
const inEnglish = errorTextIn(Locale.English);
const USER = UserId('user-1');
const RUN = RunId('run-1');
const TARGET = CredentialId('moneybird-target');
const OTHER = CredentialId('moneybird-other');

class RecordingProvider implements AccountingProvider {
    readonly id = 'moneybird';
    readonly label = 'Moneybird';
    beforeSend: () => void = () => undefined;
    openSessions = 0;
    readonly posted: string[] = [];

    constructor(
        private readonly isSessionRejected: boolean,
        private readonly lookup: Error | ProviderMutation[] = [],
        private readonly lostAnswer: Error | null = null,
    ) {}

    async openSession(_options: OpenSessionOptions): Promise<ProviderSession> {
        this.openSessions += 1;
        await Promise.resolve();
        if (this.isSessionRejected) throw new Error('Rejected credentials');
        return {
            close: async () => {
                await Promise.resolve();
            },
            countMutations: async () => {
                await Promise.resolve();
                return null;
            },
            latestMutationDate: async () => {
                await Promise.resolve();
                return null;
            },
            listAllMutations: () =>
                Promise.resolve({
                    coverage: MutationHistoryCoverage.Invoices,
                    mutations: [],
                }),
            listLedgers: async () => {
                await Promise.resolve();
                return [];
            },
            listMutations: async () => {
                await Promise.resolve();
                if (this.lookup instanceof Error) throw this.lookup;
                return this.lookup;
            },
            postBooking: async (
                booking,
                attempt,
            ): Promise<PostBookingResult> => {
                await new Promise((resolve) => setTimeout(resolve, 5));
                this.beforeSend();
                await attempt.assertMayCreate();
                attempt.assertMaySend();
                this.posted.push(booking.txnId);
                if (this.lostAnswer !== null) throw this.lostAnswer;
                return { externalId: ExternalId(`ext-${booking.txnId}`) };
            },
            taxCodes: () => Promise.reject(new Error('unused')),
        };
    }
}

async function drain(
    events: AsyncIterable<ImportEvent>,
): Promise<ImportEvent[]> {
    return Array.fromAsync(events);
}

function plannedRun(direction: 'IN' | 'OUT' = 'OUT'): AccountingRun {
    const ledger = { id: LedgerId('1'), label: 'Ledger' };
    return {
        accountingCredentialId: TARGET,
        apiCredentialIds: [],
        bookings: ['txn-a', 'txn-b'].map((txnId) => ({
            amountEur: 10,
            bank: ledger,
            counterpartLedger: ledger,
            counterpartName: 'Shop',
            date: isoDateSchema.parse('2026-01-02'),
            direction,
            notes: [],
            sourceCurrency: currencyCodeSchema.parse('EUR'),
            taxCode: 'NONE',
            txnId,
        })),
        createdAt: new Date('2026-01-03T00:00:00Z'),
        errorMessage: null,
        id: RUN,
        outcomes: {},
        startDate: '2026-01-01',
        status: 'planned',
        summary: {
            bookingsCount: 2,
            missingBankCurrencies: [],
            skippedCurrency: 0,
            skippedNoBank: 0,
            totalEur: 20,
            unknownsCount: 0,
        },
        updatedAt: new Date('2026-01-03T00:00:00Z'),
        userId: USER,
    };
}

function push(credentialId: string) {
    return runPush({
        accountingCredential: {
            id: credentialId,
            kind: 'moneybird',
            meta: {},
            secret: 'secret',
        },
        runId: RUN,
        userId: USER,
    });
}

function useProvider(provider: RecordingProvider): void {
    ProviderRegistry.instance().register(provider);
}

beforeEach(() => {
    vi.restoreAllMocks();
    store.failingFinishes.remaining = 0;
    store.failingSaves.remaining = 0;
    store.runs.clear();
    store.runs.set(RUN, plannedRun());
});

describe('runPush', () => {
    it('posts each booking once when two pushes of the same run overlap', async () => {
        const provider = new RecordingProvider(false);
        useProvider(provider);

        await Promise.all([drain(push(TARGET)), drain(push(TARGET))]);

        expect(
            provider.posted.toSorted((left, right) =>
                left.localeCompare(right),
            ),
        ).toEqual(['txn-a', 'txn-b']);
        expect(store.runs.get(RUN)?.status).toBe('posted');
    });

    it('marks the run failed with the reason when the provider session cannot open', async () => {
        useProvider(new RecordingProvider(true));

        await drain(push(TARGET));

        const run = store.runs.get(RUN);
        expect(run?.status).toBe('failed');
        expect(run?.errorMessage).toBe(
            'No connection with Moneybird, so this attempt posted no bookings. What was already posted stays posted. Something unexpected went wrong. Reload the page and try again.',
        );
        expect(inDutch(run?.summary?.errorText ?? '')).toBe(
            'Geen verbinding met Moneybird, dus deze poging heeft niets geboekt. Wat al geboekt was, blijft geboekt. Er ging iets onverwachts mis. Herlaad de pagina en probeer het opnieuw.',
        );
    });

    it('refuses to post a run with a credential other than its saved target', async () => {
        const provider = new RecordingProvider(false);
        useProvider(provider);

        const events = await drain(push(OTHER));

        expect(provider.openSessions).toBe(0);
        expect(events).toContainEqual(
            expect.objectContaining({ kind: 'log', level: 'error' }),
        );
        expect(store.runs.get(RUN)?.status).toBe('planned');
    });

    it('does not post a payout the backend already holds, and says why', async () => {
        const provider = new RecordingProvider(false, [
            {
                amount: 10,
                date: '2026-01-03',
                description: null,
                externalId: ExternalId('77'),
                ledgerId: LedgerId('9'),
                paymentReference: 'other-source',
                rows: [
                    {
                        amount: 10,
                        description: null,
                        ledgerId: LedgerId('1'),
                        vatCode: null,
                    },
                ],
                type: '5',
            },
        ]);
        useProvider(provider);
        store.runs.set(RUN, plannedRun('IN'));

        const events = await drain(push(TARGET));

        expect(provider.posted).toEqual([]);
        const failed = events.find((event) => event.kind === 'failed');
        expect(inEnglish(failed?.error ?? '')).toBe(DUPLICATE_IN_ENGLISH);
        expect(inDutch(failed?.error ?? '')).toBe(DUPLICATE_IN_DUTCH);
        const run = store.runs.get(RUN);
        expect(run?.status).toBe('failed');
        expect(run?.outcomes['txn-a']?.error).toBe(DUPLICATE_IN_ENGLISH);
        expect(inDutch(run?.outcomes['txn-a']?.errorText ?? '')).toBe(
            DUPLICATE_IN_DUTCH,
        );
    });

    it('posts nothing and leaves the bookings editable when the duplicate lookup fails', async () => {
        const provider = new RecordingProvider(
            false,
            new Error('lookup unavailable'),
        );
        useProvider(provider);
        store.runs.set(RUN, plannedRun('IN'));

        await drain(push(TARGET));

        const outcome = store.runs.get(RUN)?.outcomes['txn-a'];
        expect(provider.posted).toEqual([]);
        expect(outcome?.error).toBe(
            'Not posted to Moneybird in this attempt. It could not be checked whether this booking is already there. Something unexpected went wrong. Reload the page and try again.',
        );
        expect(inDutch(outcome?.errorText ?? '')).toBe(
            'Deze keer niet geboekt in Moneybird. Er kon niet worden gecontroleerd of deze boeking er al staat. Er ging iets onverwachts mis. Herlaad de pagina en probeer het opnieuw.',
        );
        expect(outcome).not.toHaveProperty('mayBePosted');
    });

    it('saves a posted outcome again when the first save fails', async () => {
        const provider = new RecordingProvider(false);
        useProvider(provider);
        store.failingSaves.remaining = 1;

        await drain(push(TARGET));

        const run = store.runs.get(RUN);
        expect(run?.status).toBe('posted');
        expect(run?.outcomes['txn-a']?.status).toBe('posted');
        expect(run?.outcomes['txn-b']?.status).toBe('posted');
        expect(provider.posted).toHaveLength(2);
    });

    it('still records a posted booking when the run is closed after its own save failed', async () => {
        useProvider(new RecordingProvider(false));
        store.failingSaves.remaining = 6;

        const events = await drain(push(TARGET));

        const run = store.runs.get(RUN);
        expect(run?.status).toBe('posted');
        expect(run?.outcomes['txn-a']).toMatchObject({ status: 'posted' });
        expect(events.filter(({ kind }) => kind === 'failed')).toEqual([]);
    });

    it('keeps the run locked and says so when a posted booking cannot be recorded at all', async () => {
        useProvider(new RecordingProvider(false));
        store.failingSaves.remaining = 6;
        store.failingFinishes.remaining = 3;

        const events = await drain(push(TARGET));

        expect(store.runs.get(RUN)?.status).toBe('posting');
        const failed = events
            .filter((event) => event.kind === 'failed')
            .find(({ txnId }) => txnId === 'txn-a');
        expect(inEnglish(failed?.error ?? '')).toContain(
            'as ext-txn-a, but that could not be saved here',
        );
        expect(failed?.mayBePosted).toBe(true);
    });

    it('sends nothing any more once the run has taken so long that another may continue it', async () => {
        const provider = new RecordingProvider(false);
        const start = Date.now();
        provider.beforeSend = () => {
            vi.spyOn(Date, 'now').mockReturnValue(start + 11 * 60_000);
        };
        useProvider(provider);

        const events = await drain(push(TARGET));

        expect(provider.posted).toEqual([]);
        expect(store.runs.get(RUN)?.status).toBe('posting');
        const messages = events
            .filter((event) => event.kind === 'log')
            .map(({ message }) => inEnglish(message));
        expect(messages).toContainEqual(
            expect.stringContaining('not posted yet'),
        );
    });

    it('sends a booking once when the answer is lost, and keeps it as possibly posted', async () => {
        const provider = new RecordingProvider(
            false,
            [],
            new Error('Request timed out'),
        );
        useProvider(provider);

        const events = await drain(push(TARGET));

        const run = store.runs.get(RUN);
        expect(provider.posted).toHaveLength(2);
        expect(events).toContainEqual(
            expect.objectContaining({
                kind: 'failed',
                mayBePosted: true,
                txnId: 'txn-a',
            }),
        );
        expect(run?.outcomes['txn-a']).toMatchObject({
            error: expect.stringContaining(
                'was not confirmed by Moneybird, so it may be there',
            ) as string,
            mayBePosted: true,
            status: 'failed',
        });
    });

    it('sends a refused booking once and leaves it editable', async () => {
        const provider = new RecordingProvider(
            false,
            [],
            new MoneybirdApiError(
                422,
                { error: 'Invalid ledger' },
                RequestPurpose.Booking,
            ),
        );
        useProvider(provider);

        const events = await drain(push(TARGET));

        const outcome = store.runs.get(RUN)?.outcomes['txn-a'];
        expect(provider.posted).toHaveLength(2);
        expect(events.find(({ kind }) => kind === 'failed')).not.toHaveProperty(
            'mayBePosted',
        );
        expect(outcome?.status).toBe('failed');
        expect(outcome?.error).toBe(
            'Not posted to Moneybird. Moneybird did not accept this. Check the ledger account, the VAT code, the date and the amount. Moneybird says: “Invalid ledger”.',
        );
        expect(outcome).not.toHaveProperty('mayBePosted');
        const [message, fields] = warn.mock.calls.at(-1) ?? [];
        expect(message).toBe('[accounting.post] failed');
        expect(fields).toMatchObject({
            err: { cause: { message: 'Invalid ledger (status=422)' } },
        });
    });
});
