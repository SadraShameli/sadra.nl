import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';
import { textIn } from '~/lib/i18n/textIn';
import {
    createDefaultTradingPlan,
    deleteAllAssessments,
    deleteAssessment,
    deletePrep,
    deleteTradingPlan,
    recordAssessmentOutcome,
    reorderTradingPlans,
    savePrep,
    setActiveTradingPlan,
    updateTradingPlan,
} from '~/lib/trading/actions';
import { dateKey } from '~/lib/trading/analytics';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';
import { shownPlan } from '~/lib/trading/planText';

import {
    assertInsertedForUser,
    assertUserScopedWhere,
    type FakeRow,
    insertedColumnValues,
    type IssuedQuery,
    readTable,
    TransactionStep,
    transactionSteps,
    writeTable,
} from '../../server/fakeDatabase';

const USER_ID = 'user-trading-actions';
const PLAN_ID = '00000000-0000-4000-8000-000000000001';
const OTHER_PLAN_ID = '00000000-0000-4000-8000-000000000003';
const ASSESSMENT_ID = '00000000-0000-4000-8000-000000000002';
const TRADING_PLAN_TABLE = /trading_plan$/;
const DEFAULT_PLAN_LOCK = `trading-default-plan:${USER_ID}`;

interface FakeState {
    queries: IssuedQuery[];
    respond: (query: IssuedQuery) => FakeRow[];
}

const fake = vi.hoisted(() => {
    const state: FakeState = { queries: [], respond: () => [] };
    return state;
});

const refresh = vi.hoisted(() => vi.fn());

const request = vi.hoisted(() => ({ headers: new Headers() }));

vi.mock('next/headers', () => ({
    headers: () => Promise.resolve(request.headers),
}));

vi.mock('next/cache', () => ({ refresh }));

vi.mock('~/lib/auth/server', () => ({
    getServerSession: () => Promise.resolve({ user: { id: USER_ID } }),
}));

vi.mock('~/server/db', async () => {
    const { createFakeDatabase } = await import('../../server/fakeDatabase');
    const tradingSchema = await import('~/server/db/schemas/trading');
    const { database, queries } = createFakeDatabase((query) =>
        fake.respond(query),
    );
    fake.queries = queries;
    return { db: database, ...tradingSchema };
});

function inserts(): IssuedQuery[] {
    return fake.queries.filter((query) => query.text.startsWith('insert into'));
}

describe('deleteTradingPlan', () => {
    beforeEach(() => {
        fake.queries.length = 0;
    });

    it('hands the active mark to another plan of the same user only', async () => {
        fake.respond = (query) =>
            readTable(query) === null
                ? []
                : [
                      { id: PLAN_ID, is_active: true },
                      { id: OTHER_PLAN_ID, is_active: false },
                  ];
        await expect(deleteTradingPlan({ planId: PLAN_ID })).rejects.toThrow(
            'NEXT_REDIRECT',
        );
        const writes = fake.queries.filter(
            (query) => writeTable(query) !== null,
        );
        expect(writes).toHaveLength(2);
        for (const write of writes) assertUserScopedWhere(write, USER_ID);
        expect(writes.at(1)?.params).toContain(OTHER_PLAN_ID);
    });
});

describe('updateTradingPlan', () => {
    const input = { config: DEFAULT_PLAN, name: 'Winter', planId: PLAN_ID };

    async function redirectDigest(): Promise<string> {
        try {
            await updateTradingPlan(input);
        } catch (error) {
            return error instanceof Error && 'digest' in error
                ? String(error.digest)
                : '';
        }
        return '';
    }

    it('confirms a plan it has updated', async () => {
        fake.respond = () => [{ id: PLAN_ID }];
        expect(await redirectDigest()).toContain('success=plan_saved');
    });

    it('does not claim a save when no plan was updated', async () => {
        fake.respond = () => [];
        const digest = await redirectDigest();
        expect(digest).toContain('error=plan_not_found');
        expect(digest).not.toContain('plan_saved');
    });
});

describe('createDefaultTradingPlan', () => {
    beforeEach(() => {
        fake.queries.length = 0;
        fake.respond = () => [];
        refresh.mockClear();
        request.headers = new Headers();
    });

    it('creates the active default plan for a user who has none', async () => {
        await createDefaultTradingPlan();
        const [insert] = inserts();
        if (!insert) throw new Error('no insert issued');
        expect(writeTable(insert)).toMatch(TRADING_PLAN_TABLE);
        assertInsertedForUser(insert, USER_ID);
        expect(insertedColumnValues(insert, 'name')).toEqual([
            'My trading plan',
        ]);
        expect(insertedColumnValues(insert, 'is_active')).toEqual([true]);
        expect(insertedColumnValues(insert, 'config')).toEqual([
            JSON.stringify(DEFAULT_PLAN),
        ]);
        expect(refresh).toHaveBeenCalledOnce();
    });

    it('stores the standard plan in English for a Dutch reader too', async () => {
        request.headers = new Headers({ [LOCALE_HEADER]: Locale.Dutch });
        await createDefaultTradingPlan();
        const [insert] = inserts();
        if (!insert) throw new Error('no insert issued');
        expect(insertedColumnValues(insert, 'name')).toEqual([
            'My trading plan',
        ]);
        expect(insertedColumnValues(insert, 'config')).toEqual([
            JSON.stringify(DEFAULT_PLAN),
        ]);
    });

    it('takes a per-user lock before checking, inside one transaction', async () => {
        await createDefaultTradingPlan();
        const [begin, lock, check] = fake.queries;
        expect(begin?.text).toBe(TransactionStep.Begin);
        expect(lock?.text).toBe(
            'select pg_advisory_xact_lock(hashtextextended($1, 0))',
        );
        expect(lock?.params).toEqual([DEFAULT_PLAN_LOCK]);
        if (!check) throw new Error('no existence check issued');
        expect(readTable(check)).toMatch(TRADING_PLAN_TABLE);
        assertUserScopedWhere(check, USER_ID);
        expect(transactionSteps(fake.queries)).toEqual([
            TransactionStep.Begin,
            TransactionStep.Commit,
        ]);
    });

    it('turns the standard names a Dutch reader saves back into English', async () => {
        request.headers = new Headers({ [LOCALE_HEADER]: Locale.Dutch });
        const { config, name } = shownPlan(
            textIn(Locale.Dutch, 'tradeChecklist'),
            { config: DEFAULT_PLAN, name: 'My trading plan' },
        );
        expect(name).toBe('Mijn tradingplan');

        await expect(
            updateTradingPlan({ config, name, planId: PLAN_ID }),
        ).rejects.toThrow('NEXT_REDIRECT');

        const [update] = fake.queries;
        expect(update?.params).toContain('My trading plan');
        expect(update?.params).toContain(JSON.stringify(DEFAULT_PLAN));
    });

    it('writes nothing when the user already has a plan', async () => {
        fake.respond = (query) =>
            (readTable(query) ?? '').endsWith('trading_plan')
                ? [{ id: PLAN_ID }]
                : [];
        await createDefaultTradingPlan();
        expect(inserts()).toHaveLength(0);
        expect(refresh).toHaveBeenCalledOnce();
    });
});

describe('mutating trading actions refresh the router', () => {
    beforeEach(() => {
        fake.queries.length = 0;
        fake.respond = (query) =>
            query.text.includes(' returning ') ? [{ id: ASSESSMENT_ID }] : [];
        refresh.mockClear();
    });

    it.each([
        {
            call: () => setActiveTradingPlan({ planId: PLAN_ID }),
            name: 'setActiveTradingPlan',
        },
        {
            call: () => reorderTradingPlans({ orderedIds: [PLAN_ID] }),
            name: 'reorderTradingPlans',
        },
        {
            call: () => deleteAssessment({ id: ASSESSMENT_ID }),
            name: 'deleteAssessment',
        },
        { call: () => deleteAllAssessments(), name: 'deleteAllAssessments' },
        {
            call: () => deletePrep({ date: '2026-10-15' }),
            name: 'deletePrep',
        },
        {
            call: () =>
                savePrep({
                    checks: {
                        accountRiskReset: true,
                        economicEventsChecked: true,
                        htfBiasConfirmed: false,
                        journalReviewed: false,
                        keyLevelsMarked: true,
                        mentalCheckIn: true,
                        setupPlanWritten: false,
                    },
                    date: dateKey(new Date()),
                    notes: null,
                    planId: PLAN_ID,
                }),
            name: 'savePrep',
        },
        {
            call: () =>
                recordAssessmentOutcome({
                    actualRiskTaken: null,
                    executionDeviations: null,
                    followedPlan: true,
                    id: ASSESSMENT_ID,
                    notes: null,
                    outcome: 'win',
                    outcomeR: 2,
                }),
            name: 'recordAssessmentOutcome',
        },
    ])('$name calls refresh once after writing', async ({ call }) => {
        await call();
        expect(fake.queries.length).toBeGreaterThan(0);
        expect(refresh).toHaveBeenCalledOnce();
    });
});

it('refuses the preparation of another day than today', async () => {
    fake.queries.length = 0;
    await expect(
        savePrep({
            checks: {
                accountRiskReset: true,
                economicEventsChecked: true,
                htfBiasConfirmed: true,
                journalReviewed: true,
                keyLevelsMarked: true,
                mentalCheckIn: true,
                setupPlanWritten: true,
            },
            date: '2026-10-15',
            notes: null,
            planId: PLAN_ID,
        }),
    ).rejects.toThrow('today');
    expect(fake.queries).toEqual([]);
});

describe('the result of a trade', () => {
    it.each([
        { outcome: 'loss', outcomeR: 2, reason: 'a loss that gained' },
        { outcome: 'win', outcomeR: -1, reason: 'a win that lost' },
        {
            actualRiskTaken: -50,
            outcome: 'loss',
            outcomeR: -1,
            reason: 'a negative risk',
        },
    ] as const)('refuses $reason', async ({ reason: _, ...result }) => {
        fake.queries = [];
        await expect(
            recordAssessmentOutcome({
                actualRiskTaken: null,
                executionDeviations: null,
                followedPlan: null,
                id: ASSESSMENT_ID,
                notes: null,
                ...result,
            }),
        ).rejects.toThrow();
        expect(fake.queries).toEqual([]);
    });
});
