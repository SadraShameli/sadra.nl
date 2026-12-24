import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { liftingAnalyticsRouter } from '~/server/api/routers/lifting/analytics';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    assertUserScopedWhere,
    createFakeDatabase,
    type FakeRow,
    type IssuedQuery,
    readTable,
} from '../fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const schema = await import('~/server/db/schemas/lifting');
    return { db: {}, ...schema };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

const USER_ID = 'lifting-user';
const NOW = new Date('2026-10-14T12:00:00Z');
const WEEKS = 21;
const DAY_MS = 24 * 60 * 60 * 1000;

function callerWith(respond: (query: IssuedQuery) => FakeRow[]) {
    const { database, queries } = createFakeDatabase(respond);
    const caller = createCallerFactory(
        createTRPCRouter({ analytics: liftingAnalyticsRouter }),
    )({
        db: database,
        headers: new Headers(),
        session: {
            user: {
                email: 'lifter@example.com',
                id: USER_ID,
                role: 'user',
            },
        } as never,
    });
    return { caller, queries };
}

function limited(query: IssuedQuery, rows: FakeRow[]): FakeRow[] {
    const limit = /\slimit \$(\d+)/i.exec(query.text);
    return limit?.[1] === undefined
        ? rows
        : rows.slice(0, Number(query.params[Number(limit[1]) - 1]));
}

function weeklyWorkouts(): FakeRow[] {
    return Array.from({ length: WEEKS }, (_, index) => {
        const startedAt = new Date(NOW.getTime() - index * 7 * DAY_MS);
        return {
            ended_at: startedAt,
            id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
            name: `Workout ${String(index)}`,
            started_at: startedAt,
        };
    });
}

describe('lifting analytics summaryHero', () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('hands over every session time, not only the latest 20 workouts, for the browser to count weeks', async () => {
        const { caller } = callerWith((query) =>
            readTable(query) === 'sadranl_lifting_workout'
                ? limited(query, weeklyWorkouts())
                : [],
        );
        const summary = await caller.analytics.summaryHero();
        expect(summary.sessions).toHaveLength(WEEKS);
        expect(summary.sessions[0]).toEqual(NOW);
        expect(summary.weekStart).toBe('mon');
        expect(summary.lastWorkout?.name).toBe('Workout 0');
    });

    it('names the exercise of each recent record', async () => {
        const { caller, queries } = callerWith(() => []);
        await caller.analytics.summaryHero();
        const records = queries.find(
            (query) => readTable(query) === 'sadranl_lifting_personal_record',
        );
        expect(records?.text).toMatch(
            /inner join "sadranl_lifting_exercise" on/i,
        );
        expect(records?.text).toContain('"sadranl_lifting_exercise"."name"');
    });

    it.each(['summaryHero', 'consistency'] as const)(
        'bounds the session times of %s and reads only those of the user',
        async (procedure) => {
            const { caller, queries } = callerWith((query) =>
                query.text.includes('lifting_settings')
                    ? [{ week_start: 'sun' }]
                    : [],
            );
            const result = await caller.analytics[procedure]();
            expect(result).toMatchObject({ sessions: [], weekStart: 'sun' });
            const history = queries.filter((query) =>
                /^select "started_at" from/i.test(query.text),
            );
            expect(history).toHaveLength(1);
            for (const query of history) {
                assertUserScopedWhere(query, USER_ID);
                expect(query.text).toMatch(/order by .*desc limit \$\d+/i);
                expect(query.params).toContain(5000);
            }
        },
    );
});
