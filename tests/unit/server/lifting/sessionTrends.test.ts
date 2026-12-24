import { describe, expect, it, vi } from 'vitest';

import { liftingAnalyticsRouter } from '~/server/api/routers/lifting/analytics';
import { createCallerFactory } from '~/server/api/trpc';

import { createFakeDatabase } from '../fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    return { ...databaseSchema, db: {} };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));

const STARTED_AT = new Date('2026-05-30T22:30:00Z');
const LATER = new Date('2026-05-31T18:00:00Z');
const RANGE = {
    from: new Date('2026-05-01T00:00:00Z'),
    to: new Date('2026-06-01T00:00:00Z'),
};

const caller = createCallerFactory(liftingAnalyticsRouter)({
    db: createFakeDatabase(() => [
        { reps: 1, started_at: STARTED_AT, weight_kg: 100 },
        { reps: 1, started_at: STARTED_AT, weight_kg: 50 },
        { reps: 2, started_at: LATER, weight_kg: 10 },
    ]).database,
    headers: new Headers(),
    session: {
        user: { email: 'a@x.test', id: 'u1', role: 'user' },
    } as never,
});

describe('lifting trends leave the choice of day to the reader', () => {
    it('totals the tonnage per session start', async () => {
        expect(await caller.frequencyHeatmap(RANGE)).toEqual([
            { startedAt: STARTED_AT, tonnageKg: 150 },
            { startedAt: LATER, tonnageKg: 20 },
        ]);
    });

    it('gives the best estimate per session start', async () => {
        const trend = await caller.e1rmTrend({
            ...RANGE,
            exerciseId: '00000000-0000-4000-8000-000000000001',
        });
        expect(trend.map((session) => session.startedAt)).toEqual([
            STARTED_AT,
            LATER,
        ]);
        expect(trend[0]?.e1rm).toBe(100);
    });
});
