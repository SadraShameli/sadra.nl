import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';
import type { ImportEvent } from '~/lib/accounting/runner';
import type { AccountingRun } from '~/lib/accounting/runs/repo';
import type { RunOutcome } from '~/lib/accounting/runs/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import {
    CredentialId,
    LedgerId,
    RunId,
    UserId,
} from '~/lib/accounting/core/ids';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

import { EBoekhoudenPostingServer } from './eboekhouden-posting-server';
import { LostAnswer, MoneybirdPostingServer } from './moneybird-posting-server';

const store = vi.hoisted((): { run: unknown } => ({ run: null }));

vi.mock('server-only', () => ({}));
vi.mock('~/lib/observability/logger', () => ({
    captureError: vi.fn(),
    logger: { warn: vi.fn() },
}));
vi.mock('~/lib/accounting/runs/repo', async () => {
    const { memoryRunRepo } = await import('./memoryRunRepo');
    return { accountingRunRepo: memoryRunRepo(store) };
});

const { runPush } = await import('~/lib/accounting/runner');

const START = new Date('2026-11-10T12:00:00Z');
const MINUTE = 60_000;
const inEnglish = errorTextIn(Locale.English);
const TARGET = CredentialId('target');

function bookingOf(txnId: string, fields: Partial<Booking> = {}): Booking {
    return {
        amountEur: 10,
        bank: { id: LedgerId('2'), label: 'Bank' },
        counterpartLedger: { id: LedgerId('1'), label: 'Payouts' },
        counterpartName: 'Payer',
        date: isoDateSchema.parse('2026-11-03'),
        direction: 'OUT',
        notes: [],
        sourceCurrency: currencyCodeSchema.parse('EUR'),
        taxCode: 'GEEN',
        txnId,
        ...fields,
    };
}

function logTexts(events: readonly ImportEvent[]): string[] {
    return events
        .filter((event) => event.kind === 'log')
        .map(({ message }) => inEnglish(message));
}

function outcomeOf(txnId: string): RunOutcome | undefined {
    return storedRun().outcomes[txnId];
}

function passMinutes(minutes: number): void {
    vi.setSystemTime(Date.now() + minutes * MINUTE);
}

function plan(bookings: Booking[]): void {
    const now = new Date();
    const run: AccountingRun = {
        accountingCredentialId: TARGET,
        apiCredentialIds: [],
        bookings,
        createdAt: now,
        errorMessage: null,
        id: RunId('run'),
        outcomes: {},
        startDate: '2026-01-01',
        status: 'planned',
        summary: {
            bookingsCount: bookings.length,
            missingBankCurrencies: [],
            skippedCurrency: 0,
            skippedNoBank: 0,
            totalEur: 0,
            unknownsCount: 0,
        },
        updatedAt: now,
        userId: UserId('user'),
    };
    store.run = run;
}

function push(kind: string): Promise<ImportEvent[]> {
    return Array.fromAsync(
        runPush({
            accountingCredential: {
                id: TARGET,
                kind,
                meta: { administrationId: 'admin' },
                secret: 'secret',
            },
            runId: RunId('run'),
            userId: 'user',
        }),
    );
}

function storedRun(): AccountingRun {
    return store.run as AccountingRun;
}

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('posting to Moneybird', () => {
    let server: MoneybirdPostingServer;

    beforeEach(() => {
        server = new MoneybirdPostingServer();
        vi.spyOn(globalThis, 'fetch').mockImplementation(server.respond);
    });

    it('does not resend a lost invoice while the first attempt may still arrive', async () => {
        plan([bookingOf('a')]);
        server.lostCreate = LostAnswer.Late;
        await push('moneybird');
        expect(outcomeOf('a')).toMatchObject({ mayBePosted: true });
        server.lostCreate = null;

        passMinutes(5);
        await push('moneybird');

        expect(server.created).toEqual(['a']);
        expect(outcomeOf('a')).toMatchObject({
            error: expect.stringContaining('may still arrive') as string,
            mayBePosted: true,
        });

        server.deliverLate();
        passMinutes(6);
        await push('moneybird');
        expect(server.created).toEqual(['a']);
        expect(storedRun().status).toBe('posted');
    });

    it('reports two invoices when the first attempt arrives after the resend looked', async () => {
        plan([bookingOf('a')]);
        server.lostCreate = LostAnswer.Late;
        await push('moneybird');
        server.lostCreate = null;
        server.onCreated = () => {
            server.deliverLate();
        };

        passMinutes(11);
        await push('moneybird');

        expect(server.invoices).toHaveLength(2);
        expect(storedRun().status).not.toBe('posted');
        expect(outcomeOf('a')).toMatchObject({
            error: expect.stringContaining('2 entries') as string,
            mayBePosted: true,
        });
    });

    it('does not pay again while a lost payment may still arrive', async () => {
        plan([bookingOf('a')]);
        server.lostPayment = LostAnswer.Late;
        await push('moneybird');
        server.lostPayment = null;

        passMinutes(5);
        await push('moneybird');
        expect(server.invoices[0]?.payments).toBe(0);
        expect(outcomeOf('a')).toMatchObject({ mayBePosted: true });

        server.deliverLate();
        await push('moneybird');
        expect(server.invoices[0]?.payments).toBe(1);
        expect(storedRun().status).toBe('posted');
    });

    it('reports two payments when the first arrives after the resend looked', async () => {
        plan([bookingOf('a')]);
        server.lostPayment = LostAnswer.Late;
        await push('moneybird');
        server.lostPayment = null;
        server.onPaid = () => {
            server.deliverLate();
        };

        passMinutes(11);
        await push('moneybird');

        expect(server.invoices[0]?.payments).toBe(2);
        expect(outcomeOf('a')).toMatchObject({
            error: expect.stringContaining('2 payments') as string,
            mayBePosted: true,
        });
    });

    it('holds a resend when the list shows only the late first invoice', async () => {
        plan([bookingOf('a')]);
        server.lostCreate = LostAnswer.Late;
        await push('moneybird');
        server.lostCreate = null;
        server.onCreated = () => {
            server.deliverLate();
            server.hidden.add('inv-2');
        };

        passMinutes(11);
        await push('moneybird');

        const outcome = outcomeOf('a');
        expect(outcome).toMatchObject({ mayBePosted: true, status: 'failed' });
        expect(outcome?.error).toContain('inv-1');
        expect(outcome?.error).toContain('inv-2');
        expect(server.invoices.map(({ payments }) => payments)).toEqual([0, 0]);
    });

    it('holds a resend when the list shows only the late first payment', async () => {
        plan([bookingOf('a')]);
        server.lostPayment = LostAnswer.Late;
        await push('moneybird');
        server.lostPayment = null;
        server.onPaid = () => {
            server.deliverLate();
            server.hidden.add('inv-1-payment-1');
        };

        passMinutes(11);
        await push('moneybird');

        expect(server.invoices[0]?.payments).toBe(2);
        expect(outcomeOf('a')).toMatchObject({
            error: expect.stringContaining('payment') as string,
            mayBePosted: true,
            status: 'failed',
        });
    });

    it('lists the invoices once while thirty bookings are held', async () => {
        plan(Array.from({ length: 30 }, (_, index) => bookingOf(`t${index}`)));
        server.lostCreate = LostAnswer.Late;
        await push('moneybird');
        server.lostCreate = null;
        expect(server.lists).toBe(2);

        passMinutes(5);
        await push('moneybird');

        expect(server.created).toHaveLength(30);
        expect(server.lists).toBe(4);
    });

    it('says so when the books take longer to look through than one run allows', async () => {
        plan([bookingOf('a')]);
        server.onListed = () => {
            vi.setSystemTime(Date.now() + 13_000);
        };

        await push('moneybird');

        expect(server.created).toEqual([]);
        expect(storedRun().errorMessage).toContain('too many entries');
    });

    it('waits again when the list does not show the invoice of a resend yet', async () => {
        plan([bookingOf('a')]);
        server.lostCreate = LostAnswer.Late;
        await push('moneybird');
        server.lostCreate = null;
        server.onCreated = () => {
            server.hidden.add('inv-2');
        };
        passMinutes(11);
        await push('moneybird');
        expect(server.created).toHaveLength(2);
        expect(outcomeOf('a')?.error).toContain('Not finished');

        await push('moneybird');

        expect(server.created).toHaveLength(2);
        expect(outcomeOf('a')).toMatchObject({ mayBePosted: true });
    });

    it('waits when the payment was refused and the list does not show the invoice yet', async () => {
        plan([bookingOf('a')]);
        server.onCreated = () => {
            server.hidden.add('inv-1');
            server.requestsLeft = 0;
        };
        await push('moneybird');
        server.requestsLeft = Infinity;
        expect(outcomeOf('a')?.error).toContain('Not finished');

        await push('moneybird');

        expect(server.created).toEqual(['a']);
        server.hidden.clear();
        passMinutes(11);
        await push('moneybird');
        expect(server.created).toEqual(['a']);
        expect(storedRun().status).toBe('posted');
    });

    it('waits again when the list does not show the payment of a resend yet', async () => {
        plan([bookingOf('a')]);
        server.lostPayment = LostAnswer.Late;
        await push('moneybird');
        server.lostPayment = null;
        server.onPaid = () => {
            server.hidden.add('inv-1-payment-1');
        };
        passMinutes(11);
        await push('moneybird');

        await push('moneybird');

        expect(server.invoices[0]?.payments).toBe(1);
    });

    it('recognises two equal payouts of which both answers were lost', async () => {
        const payout = { direction: 'IN' } as const;
        plan([bookingOf('a', payout), bookingOf('b', payout)]);
        server.lostCreate = LostAnswer.Arrived;
        await push('moneybird');
        server.lostCreate = null;

        passMinutes(11);
        await push('moneybird');

        expect(server.created).toHaveLength(2);
        expect(storedRun().status).toBe('posted');
    });

    it('keeps a booking uncertain when only a look-alike is found', async () => {
        plan([bookingOf('a', { direction: 'IN' })]);
        server.lostCreate = LostAnswer.Late;
        await push('moneybird');
        server.lostCreate = null;
        server.invoices.push({
            date: '2026-11-04',
            details: [{ ledger_account_id: '1', price: 10 }],
            id: 'other',
            path: '/external_sales_invoices',
            payments: 1,
            reference: 'someone-else',
        });

        passMinutes(11);
        await push('moneybird');

        expect(server.created).toEqual(['a']);
        expect(outcomeOf('a')).toMatchObject({
            error: expect.stringContaining('Possible duplicate') as string,
            mayBePosted: true,
        });
    });

    it('leaves a booking editable that was never sent', async () => {
        plan([bookingOf('a')]);
        server.isLookupBroken = true;

        await push('moneybird');

        expect(server.created).toEqual([]);
        expect(outcomeOf('a')).not.toHaveProperty('mayBePosted');
        expect(outcomeOf('a')?.error).not.toContain('earlier');
    });

    it('sends few requests at the same time', async () => {
        plan(Array.from({ length: 40 }, (_, index) => bookingOf(`t${index}`)));

        await push('moneybird');

        expect(server.created).toHaveLength(40);
        expect(server.mostAtOnce).toBeLessThanOrEqual(6);
    });

    it('stops at the request limit and continues later without asking again', async () => {
        plan(Array.from({ length: 30 }, (_, index) => bookingOf(`t${index}`)));
        server.requestsLeft = 30;

        const events = await push('moneybird');

        const run = storedRun();
        expect(run.status).toBe('partial');
        expect(run.errorMessage).toContain(
            '. Post the import again to continue.',
        );
        expect(logTexts(events)).toContainEqual(
            expect.stringContaining('. Post the import again to continue.'),
        );

        server.requestsLeft = Infinity;
        passMinutes(11);
        await push('moneybird');
        expect(server.created).toHaveLength(30);
        expect(new Set(server.created).size).toBe(30);
        expect(storedRun().status).toBe('posted');
        expect(server.invoices.every(({ payments }) => payments === 1)).toBe(
            true,
        );
    });

    it('stops before the function is killed and can be continued at once', async () => {
        plan(Array.from({ length: 12 }, (_, index) => bookingOf(`t${index}`)));
        server.onCreated = () => {
            if (server.created.length === 4) {
                vi.setSystemTime(Date.now() + 40_000);
            }
        };

        await push('moneybird');

        expect(storedRun().status).toBe('partial');
        expect(server.created.length).toBeLessThan(12);

        server.onCreated = () => undefined;
        await push('moneybird');
        expect(server.created).toHaveLength(12);
        passMinutes(11);
        await push('moneybird');
        expect(server.created).toHaveLength(12);
        expect(storedRun().status).toBe('posted');
    });
});

describe('posting to eBoekhouden', () => {
    let server: EBoekhoudenPostingServer;

    beforeEach(() => {
        server = new EBoekhoudenPostingServer();
        vi.spyOn(globalThis, 'fetch').mockImplementation(
            async (input, init) => {
                await Promise.resolve();
                return server.respond(input, init);
            },
        );
    });

    it.each(['12', `rise:${'a'.repeat(64)}`, `plane:${'x'.repeat(43)}`])(
        'finds %s again although a description holds 50 characters',
        async (txnId) => {
            plan([bookingOf(txnId, { counterpartName: 'N'.repeat(60) })]);
            server.isAnswerLost = true;
            await push('eboekhouden');
            expect(server.mutations).toHaveLength(1);
            server.isAnswerLost = false;

            passMinutes(11);
            await push('eboekhouden');

            expect(server.mutations).toHaveLength(1);
            expect(storedRun().status).toBe('posted');
        },
    );

    it('treats a known payment reference as probably posted', async () => {
        plan([bookingOf('12')]);
        server.mutations.push({
            date: '2026-11-03',
            description: 'renamed by hand',
            id: 1,
            paymentReference: '12',
        });

        await push('eboekhouden');

        expect(outcomeOf('12')).toMatchObject({
            error: expect.stringContaining('payment reference') as string,
            mayBePosted: true,
        });
    });

    it('keeps a booking uncertain when the check after a known reference is cut off', async () => {
        plan([bookingOf('12')]);
        server.isLimitedAfterRefusal = true;
        server.mutations.push({
            date: '2026-11-03',
            description: 'renamed by hand',
            id: 1,
            paymentReference: '12',
        });

        await push('eboekhouden');

        expect(outcomeOf('12')).toMatchObject({ mayBePosted: true });
    });

    it('names the other cause when two long ids share their first 50 characters', async () => {
        const start = `rise:${'a'.repeat(50)}`;
        plan([bookingOf(`${start}1`), bookingOf(`${start}2`)]);

        await push('eboekhouden');

        const errors = [outcomeOf(`${start}1`), outcomeOf(`${start}2`)]
            .map((outcome) => outcome?.error)
            .filter((error) => error !== undefined);
        expect(errors).toHaveLength(1);
        expect(errors[0]).toContain('same 50 characters');
    });

    it('fetches no details when nothing has to be compared', async () => {
        for (let id = 1; id <= 50; id += 1) {
            server.mutations.push({ date: '2026-11-03', description: '-', id });
        }
        plan([bookingOf('a'), bookingOf('b')]);

        await push('eboekhouden');

        expect(storedRun().status).toBe('posted');
        expect(server.details).toBe(0);
    });

    it('keeps what was posted when a continued run cannot connect', async () => {
        plan([bookingOf('a'), bookingOf('b')]);
        storedRun().outcomes.a = { status: 'posted' };
        storedRun().status = 'partial';
        vi.mocked(fetch).mockRejectedValue(new Error('offline'));

        await push('eboekhouden');

        expect(storedRun().status).toBe('partial');
        expect(storedRun().errorMessage).toContain(
            'Something unexpected went wrong',
        );
        expect(storedRun().errorMessage).not.toContain('nothing was posted');
    });
});
