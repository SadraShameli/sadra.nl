import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loadProfileOverview } from '~/lib/dashboard/loadProfileOverview';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';
import { PREP_CHECK_KEYS } from '~/lib/trading/types';

import {
    assertUserScopedWhere,
    type FakeRow,
    type IssuedQuery,
} from '../../server/fakeDatabase';

const ENGLISH = {
    accounts: textIn(Locale.English, 'propAccounts'),
    checklist: textIn(Locale.English, 'tradeChecklist'),
    lifting: textIn(Locale.English, 'lifting'),
};
const USER_ID = 'user-overview';
const NOW = new Date('2026-12-23T03:00:00Z');
const LARGE_COLUMNS = /"(?:answers|plan_snapshot|result)"/;

const fake = vi.hoisted(() => ({
    queries: [] as IssuedQuery[],
    respond: (_query: IssuedQuery): Record<string, unknown>[] => [],
}));

vi.mock('~/server/db', async () => {
    const { createFakeDatabase } = await import('../../server/fakeDatabase');
    const lifting = await import('~/server/db/schemas/lifting');
    const prop = await import('~/server/db/schemas/prop');
    const trading = await import('~/server/db/schemas/trading');
    const { database, queries } = createFakeDatabase((query) =>
        fake.respond(query),
    );
    fake.queries = queries;
    return { ...lifting, ...prop, ...trading, db: database };
});

const PLAN_ROW: FakeRow = {
    config: DEFAULT_PLAN,
    created_at: '2026-09-01T08:00:00.000Z',
    id: '00000000-0000-4000-8000-000000000001',
    is_active: true,
    name: 'My trading plan',
    sort_order: 0,
    updated_at: '2026-09-20T08:00:00.000Z',
    user_id: USER_ID,
};

function respondWith(tables: Readonly<Record<string, FakeRow[]>>) {
    fake.respond = (query) => {
        const table = /from "sadranl_(\w+)"/.exec(query.text)?.[1] ?? '';
        return tables[table] ?? [];
    };
}

describe('loadProfileOverview', () => {
    beforeEach(() => {
        fake.queries.length = 0;
        respondWith({});
    });

    it('scopes every query to the user and leaves the large columns unread', async () => {
        await loadProfileOverview(ENGLISH, {
            now: NOW,
            userId: USER_ID,
        });
        expect(fake.queries.length).toBeGreaterThan(0);
        for (const query of fake.queries) {
            assertUserScopedWhere(query, USER_ID);
            expect(query.text).not.toMatch(LARGE_COLUMNS);
        }
    });

    it('reads the weight unit the user chose for the lifting tools', async () => {
        respondWith({ lifting_settings: [{ unit_weight: 'lb' }] });
        const overview = await loadProfileOverview(ENGLISH, {
            now: NOW,
            userId: USER_ID,
        });
        expect(overview.unitWeight).toBe('lb');
    });

    it('is empty for a new user', async () => {
        const overview = await loadProfileOverview(ENGLISH, {
            now: NOW,
            userId: USER_ID,
        });
        expect(overview).toMatchObject({
            assessments: [],
            attention: [],
            isPlanToReview: true,
            payouts: [],
            prep: null,
            program: null,
            propAccounts: { active: 0, stages: '' },
            record: null,
            workouts: [],
        });
    });

    it('still knows the newest trades and workouts after a long break', async () => {
        const at = new Date('2026-05-01T14:00:00Z');
        fake.respond = (query) => {
            const isLimited =
                query.text.includes('"created_at" >=') ||
                query.text.includes('"started_at" >=');
            if (isLimited) return [];
            if (query.text.includes('from "sadranl_trade_assessment"'))
                return [
                    {
                        created_at: at.toISOString(),
                        execution_deviations: [],
                        grade: 'A',
                        id: 'old-trade',
                        outcome: 'win',
                    },
                ];
            return query.text.includes('from "sadranl_lifting_workout"')
                ? [
                      {
                          ended_at: at.toISOString(),
                          id: 'old-workout',
                          name: 'Leg day',
                          set_count: 3,
                          started_at: at.toISOString(),
                      },
                  ]
                : [];
        };
        const overview = await loadProfileOverview(ENGLISH, {
            now: NOW,
            userId: USER_ID,
        });
        expect(overview.assessments.map(({ id }) => id)).toEqual(['old-trade']);
        expect(overview.workouts.map(({ id }) => id)).toEqual(['old-workout']);
        for (const query of fake.queries) assertUserScopedWhere(query, USER_ID);
    });

    it('counts paid payouts only and leaves out one without a pay day', async () => {
        const payout = {
            gross_cents: 100_000,
            label: 'Funded 50K',
            net_cents: 90_000,
            paid_on: '2026-12-20',
            status: 'paid',
        };
        respondWith({
            prop_payout: [payout, { ...payout, paid_on: null }],
        });
        const { payouts } = await loadProfileOverview(ENGLISH, {
            now: NOW,
            userId: USER_ID,
        });
        expect(payouts).toEqual([
            {
                accountLabel: 'Funded 50K',
                cents: 90_000,
                paidOn: '2026-12-20',
            },
        ]);
    });

    it.each([
        ['there is no plan yet', [], true],
        [
            'the active plan is the untouched starter',
            [{ ...PLAN_ROW, updated_at: PLAN_ROW.created_at }],
            true,
        ],
        ['the starter was saved once', [PLAN_ROW], false],
        [
            'the plan is their own',
            [
                {
                    ...PLAN_ROW,
                    name: 'Opening range',
                    updated_at: PLAN_ROW.created_at,
                },
            ],
            false,
        ],
    ])(
        'asks for a look at the plan when %s: %s',
        async (_case, trading_plan, expected) => {
            respondWith({ trading_plan });
            for (const locale of [Locale.English, Locale.Dutch]) {
                const { isPlanToReview } = await loadProfileOverview(
                    {
                        ...ENGLISH,
                        checklist: textIn(locale, 'tradeChecklist'),
                    },
                    { now: NOW, userId: USER_ID },
                );
                expect(isPlanToReview).toBe(expected);
            }
        },
    );

    it('opens every check when today has no preparation', async () => {
        respondWith({ trading_plan: [PLAN_ROW] });
        const { prep } = await loadProfileOverview(ENGLISH, {
            now: NOW,
            userId: USER_ID,
        });
        expect(prep).toEqual({
            date: '2026-12-22',
            openChecks: [...PREP_CHECK_KEYS],
            totalChecks: PREP_CHECK_KEYS.length,
        });
    });

    it('reads the preparation of the plan timezone day', async () => {
        const checks = Object.fromEntries(
            PREP_CHECK_KEYS.map((key) => [key, key !== 'mentalCheckIn']),
        );
        respondWith({
            daily_preparation: [{ checks }],
            trading_plan: [PLAN_ROW],
        });
        const { prep } = await loadProfileOverview(ENGLISH, {
            now: NOW,
            userId: USER_ID,
        });
        expect(prep?.openChecks).toEqual(['mentalCheckIn']);
        const query = fake.queries.find(({ text }) =>
            text.includes('from "sadranl_daily_preparation"'),
        );
        expect(query?.params).toContain('2026-12-22');
    });
});
