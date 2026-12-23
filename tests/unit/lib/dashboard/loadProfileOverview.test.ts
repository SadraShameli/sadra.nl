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

const ENGLISH = textIn(Locale.English, 'lifting');
const USER_ID = 'user-overview';
const NOW = new Date('2026-12-23T03:00:00Z');
const TOTALS_TABLE = 'from "sadranl_user"';
const LARGE_COLUMNS = /"(?:answers|plan_snapshot|result)"/;

const fake = vi.hoisted(() => ({
    queries: [] as IssuedQuery[],
    respond: (_query: IssuedQuery): Record<string, unknown>[] => [],
}));

vi.mock('~/server/db', async () => {
    const { createFakeDatabase } = await import('../../server/fakeDatabase');
    const lifting = await import('~/server/db/schemas/lifting');
    const trading = await import('~/server/db/schemas/trading');
    const { database, queries } = createFakeDatabase((query) =>
        fake.respond(query),
    );
    fake.queries = queries;
    return { ...lifting, ...trading, db: database };
});

const TOTALS_ROW: FakeRow = {
    devices: '2',
    sessions: '1',
    trading_plans: '3',
    workouts: '42',
};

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
        if (query.text.includes(TOTALS_TABLE)) return [TOTALS_ROW];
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
            isAdmin: false,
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
            isAdmin: false,
            now: NOW,
            userId: USER_ID,
        });
        expect(overview.unitWeight).toBe('lb');
    });

    it('is empty for a new user', async () => {
        const overview = await loadProfileOverview(ENGLISH, {
            isAdmin: false,
            now: NOW,
            userId: USER_ID,
        });
        expect(overview).toMatchObject({
            activity: [],
            assessments: [],
            attention: [],
            prep: null,
            records: [],
            workouts: [],
        });
        expect(overview.totals.devices).toBeNull();
    });

    it('counts only rows of the user in every total', async () => {
        await loadProfileOverview(ENGLISH, {
            isAdmin: false,
            now: NOW,
            userId: USER_ID,
        });
        const query = fake.queries.find(({ text }) =>
            text.includes(TOTALS_TABLE),
        );
        const owned = query?.text.match(/"(?:user_)?id" = \$\d+/g) ?? [];
        expect(owned).toHaveLength(4);
        expect(
            query?.params.filter((parameter) => parameter === USER_ID),
        ).toHaveLength(4);
    });

    it('counts devices for an admin only', async () => {
        const overview = await loadProfileOverview(ENGLISH, {
            isAdmin: true,
            now: NOW,
            userId: USER_ID,
        });
        expect(overview.totals.devices).toBe(2);
    });

    it('picks the newest finished workouts before it counts their sets', async () => {
        await loadProfileOverview(ENGLISH, {
            isAdmin: false,
            now: NOW,
            userId: USER_ID,
        });
        const query = fake.queries.find(({ text }) =>
            /"ended_at" is not null/i.test(text),
        );
        expect(query?.text).toMatch(
            /"id" in \(select "id" from "sadranl_lifting_workout" where .*"ended_at" is not null.* order by .*"ended_at" desc limit \$\d+\)/i,
        );
        expect(
            query?.params.filter((parameter) => parameter === USER_ID),
        ).toHaveLength(2);
    });

    it('opens every check when today has no preparation', async () => {
        respondWith({ trading_plan: [PLAN_ROW] });
        const { prep } = await loadProfileOverview(ENGLISH, {
            isAdmin: false,
            now: NOW,
            userId: USER_ID,
        });
        expect(prep).toEqual({
            date: '2026-12-22',
            openChecks: [...PREP_CHECK_KEYS],
            planName: 'My trading plan',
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
            isAdmin: false,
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
