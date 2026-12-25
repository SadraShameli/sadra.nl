import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RunOutcome, RunStatus } from '~/lib/accounting/runs/types';

import { RunId, UserId } from '~/lib/accounting/core/ids';
import { failureOf } from '~/lib/accounting/runs/failureOf';
import { accountingRunRepo } from '~/lib/accounting/runs/repo';
import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { accountingRouter } from '~/server/api/routers/accounting';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import type { FakeRow, IssuedQuery } from '../../server/fakeDatabase';

const RUN_ID = '7c9e6679-7425-40de-944b-e07fc1f90ae7';
const OTHER_RUN_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const RUN = RunId(RUN_ID);
const USER = UserId('user-1');
const MINUTE = 60_000;
const inEnglish = errorTextIn(Locale.English);

const fake = vi.hoisted(() => ({
    queries: [] as IssuedQuery[],
    rows: [] as FakeRow[],
}));

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    const { createFakeDatabase } = await import('../../server/fakeDatabase');
    const { database, queries } = createFakeDatabase((query) => {
        if (query.text.startsWith('select "id", "outcomes"')) return fake.rows;
        return fake.rows.slice(0, 1);
    });
    fake.queries = queries;
    return { ...databaseSchema, db: database };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

function attempt(minutesAgo: number): Record<string, RunOutcome> {
    const uncertainAt = new Date(Date.now() - minutesAgo * MINUTE);
    return {
        'txn-a': {
            mayBePosted: true,
            status: 'failed',
            uncertainAt: uncertainAt.toISOString(),
        },
    };
}

function caller() {
    const session = {
        user: { email: 'root@x.test', id: 'user-1', role: 'root' },
    };
    return createCallerFactory(
        createTRPCRouter({ accounting: accountingRouter }),
    )({ db: {} as never, headers: new Headers(), session: session as never });
}

async function claimedOutcomes(minutesAgo: number): Promise<string> {
    fake.rows = [
        runRow('planned', 0),
        runRow('failed', minutesAgo, attempt(minutesAgo), OTHER_RUN_ID),
    ];
    await accountingRunRepo.claimForPosting(RUN, USER);
    return JSON.stringify(updates()[0]?.params);
}

function runRow(
    status: RunStatus,
    idleMinutes: number,
    outcomes: Record<string, RunOutcome> = {},
    id = RUN_ID,
): FakeRow {
    const updatedAt = new Date(Date.now() - idleMinutes * MINUTE);
    return {
        accounting_credential_id: null,
        api_credential_ids: [],
        bookings: [{ txnId: 'txn-a' }, { txnId: 'txn-b' }],
        created_at: updatedAt,
        error_message: null,
        id,
        outcomes,
        start_date: '2026-01-01',
        status,
        summary: {},
        updated_at: updatedAt,
        user_id: 'user-1',
    };
}

function updates(): IssuedQuery[] {
    return fake.queries.filter((query) => query.text.startsWith('update'));
}

beforeEach(() => {
    fake.queries.length = 0;
});

describe('claimForPosting', () => {
    it('takes a lock for the user before it looks at running posts', async () => {
        fake.rows = [runRow('planned', 0)];

        expect(await accountingRunRepo.claimForPosting(RUN, USER)).not.toBe(
            null,
        );

        const [begin, lock, ...rest] = fake.queries.map(({ text }) => text);
        expect(begin).toBe('begin');
        expect(lock).toContain('pg_advisory_xact_lock');
        expect(rest.at(-1)).toBe('commit');
    });

    it('refuses while another run of the user is being posted', async () => {
        fake.rows = [
            runRow('planned', 0),
            runRow('posting', 1, {}, OTHER_RUN_ID),
        ];

        expect(await accountingRunRepo.claimForPosting(RUN, USER)).toBe(null);
        expect(updates()).toEqual([]);
    });

    it('refuses a run that made progress in the last minutes', async () => {
        fake.rows = [runRow('posting', 14)];

        expect(await accountingRunRepo.claimForPosting(RUN, USER)).toBe(null);
        expect(updates()).toEqual([]);
    });

    it('continues an interrupted run and marks what may already be posted', async () => {
        const posted = { externalId: '7', status: 'posted' } as never;
        fake.rows = [runRow('posting', 16, { 'txn-a': posted })];

        expect(await accountingRunRepo.claimForPosting(RUN, USER)).not.toBe(
            null,
        );

        const written = updates()[0]?.params.find(
            (value) => typeof value === 'string' && value.includes('txn-a'),
        );
        const outcomes: unknown = JSON.parse(String(written));
        expect(outcomes).toMatchObject({
            'txn-a': { externalId: '7', status: 'posted' },
            'txn-b': { mayBePosted: true, status: 'failed' },
        });
    });
});

describe('claimForPosting after another run sent the same booking', () => {
    it('carries a recent unanswered attempt over, so it is not resent yet', async () => {
        expect(await claimedOutcomes(3)).toContain('uncertainAt');
    });

    it('looks twice at a booking another run posted moments ago', async () => {
        fake.rows = [
            runRow('planned', 0),
            runRow(
                'posted',
                3,
                { 'txn-a': { status: 'posted' } },
                OTHER_RUN_ID,
            ),
        ];

        await accountingRunRepo.claimForPosting(RUN, USER);

        expect(JSON.stringify(updates()[0]?.params)).toContain('uncertainAt');
    });

    it('ignores an attempt that can no longer arrive', async () => {
        expect(await claimedOutcomes(11)).not.toContain('uncertainAt');
    });
});

describe('finishPosting', () => {
    it('stores why a run failed with its key, so it can be read in either language', async () => {
        fake.rows = [runRow('posting', 0)];
        const reason = errorText('accounting.posting.timeLimit');

        await accountingRunRepo.finishPosting(RUN, USER, {}, failureOf(reason));

        const params = updates()[0]?.params;
        expect(params).toContain('The time for one attempt was over.');
        expect(params).toContain(JSON.stringify({ errorText: reason }));
    });

    it('forgets the reason of an earlier failure', async () => {
        fake.rows = [runRow('posting', 0)];

        await accountingRunRepo.finishPosting(RUN, USER, {});

        expect(updates()[0]?.text).toContain("- 'errorText'");
        expect(updates()[0]?.params).toContain('{}');
    });
});

describe('runs.get', () => {
    it('shows an interrupted run and why its bookings cannot be edited', async () => {
        fake.rows = [runRow('posting', 16)];

        const run = await caller().accounting.runs.get({ id: RUN_ID });

        expect(inEnglish(run.bookingLocks['txn-a'] ?? '')).toContain(
            'stopped while it was posting',
        );
        expect(run).toMatchObject({
            errorMessage: expect.stringContaining('may be posted') as string,
            isInterrupted: true,
        });
    });

    it('locks only the booking that may already be posted', async () => {
        fake.rows = [
            runRow('partial', 0, {
                'txn-a': { mayBePosted: true, status: 'failed' },
            }),
        ];

        const run = await caller().accounting.runs.get({ id: RUN_ID });

        expect(run).toMatchObject({ isInterrupted: false });
        expect(Object.keys(run.bookingLocks)).toEqual(['txn-a']);
        expect(inEnglish(run.bookingLocks['txn-a'] ?? '')).toContain(
            'may already be posted',
        );
    });
});

describe('the page of one import', () => {
    it('knows which bookings an earlier import of the same books posted', async () => {
        const postedRow = {
            ...runRow('posted', 0, { 'txn-a': { status: 'posted' } }),
            accounting_credential_id: OTHER_RUN_ID,
            bookings: [
                {
                    counterpartLedger: { id: '1', label: '4600' },
                    txnId: 'txn-a',
                },
            ],
        };
        fake.rows = [postedRow];

        const run = await caller().accounting.runs.get({ id: RUN_ID });

        expect(run.postedEarlier).toMatchObject({
            'txn-a': { ledger: '4600' },
        });
        const earlier = fake.queries.at(-1);
        expect(earlier?.text).toContain('"created_at" < ');
        expect(earlier?.text).toContain('"accounting_credential_id" = ');
        expect(earlier?.params).toEqual(
            expect.arrayContaining(['user-1', OTHER_RUN_ID]),
        );
    });
});
