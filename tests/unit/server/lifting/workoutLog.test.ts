import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { liftingAnalyticsRouter } from '~/server/api/routers/lifting/analytics';
import { liftingGoalRouter } from '~/server/api/routers/lifting/goal';
import { PrSyncService } from '~/server/api/routers/lifting/pr-sync';
import { liftingSetRouter } from '~/server/api/routers/lifting/set';
import { liftingWorkoutRouter } from '~/server/api/routers/lifting/workout';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    assertUserScopedWhere,
    createFakeDatabase,
    type FakeRow,
    insertedColumnValues,
    type IssuedQuery,
    readTable,
    writeTable,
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
const EARLIER = new Date('2026-10-13T18:00:00Z');
const WORKOUT_ID = '00000000-0000-4000-8000-000000000061';
const WORKOUT_EXERCISE_ID = '00000000-0000-4000-8000-000000000062';
const EXERCISE_ID = '00000000-0000-4000-8000-000000000063';

function callerWith(respond: (query: IssuedQuery) => FakeRow[]) {
    const { database, queries } = createFakeDatabase(respond);
    const caller = createCallerFactory(
        createTRPCRouter({
            analytics: liftingAnalyticsRouter,
            goal: liftingGoalRouter,
            set: liftingSetRouter,
            workout: liftingWorkoutRouter,
        }),
    )({
        db: database,
        headers: new Headers(),
        session: {
            user: { email: 'lifter@example.com', id: USER_ID, role: 'user' },
        } as never,
    });
    return { caller, queries };
}

function setQueryOf(queries: readonly IssuedQuery[]): string {
    const query = queries.find(
        (candidate) => readTable(candidate) === 'sadranl_lifting_set',
    );
    if (query === undefined) throw new Error('no sets were read');
    return query.text;
}

beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
});

describe('ending a workout', () => {
    it('stores the given time, for the own workout only', async () => {
        const { caller, queries } = callerWith(() => [{ id: WORKOUT_ID }]);
        await expect(
            caller.workout.end({ endedAt: EARLIER, id: WORKOUT_ID }),
        ).resolves.toEqual({ endedAt: EARLIER });
        const update = queries.find(
            (query) => writeTable(query) === 'sadranl_lifting_workout',
        );
        if (update === undefined) throw new Error('nothing was stored');
        assertUserScopedWhere(update, USER_ID);
        expect(update.text).toMatch(/"started_at" <= \$\d+/);
    });

    it('refuses a time in the future without storing it', async () => {
        const { caller, queries } = callerWith(() => []);
        await expect(
            caller.workout.end({
                endedAt: new Date('2026-10-14T13:00:00Z'),
                id: WORKOUT_ID,
            }),
        ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
        expect(queries).toEqual([]);
    });

    it('refuses a time before the start of the workout', async () => {
        const { caller } = callerWith(() => []);
        await expect(
            caller.workout.end({ endedAt: EARLIER, id: WORKOUT_ID }),
        ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    });
});

describe('ending a workout that has ended already', () => {
    it('keeps the end that is stored', async () => {
        const { caller, queries } = callerWith((query) =>
            readTable(query) === 'sadranl_lifting_workout'
                ? [{ ended_at: EARLIER }]
                : [],
        );
        await expect(caller.workout.end({ id: WORKOUT_ID })).resolves.toEqual({
            endedAt: EARLIER,
        });
        const [update, read] = queries;
        if (update === undefined || read === undefined)
            throw new Error('expected an update and a read');
        expect(update.text).toContain('"ended_at" is null');
        assertUserScopedWhere(read, USER_ID);
    });
});

describe('discarding an empty workout', () => {
    it('deletes it only while it has no sets', async () => {
        const { caller, queries } = callerWith(() => [{ id: WORKOUT_ID }]);
        await expect(
            caller.workout.discard({ id: WORKOUT_ID }),
        ).resolves.toEqual({ ok: true });
        expect(queries).toHaveLength(1);
        const [removal] = queries;
        if (removal === undefined) throw new Error('nothing was deleted');
        expect(writeTable(removal)).toBe('sadranl_lifting_workout');
        assertUserScopedWhere(removal, USER_ID);
        expect(removal.text).toMatch(
            /not exists \(select .* from "sadranl_lifting_set"/u,
        );
    });

    it('refuses a workout that got sets on another device', async () => {
        const { caller } = callerWith(() => []);
        await expect(
            caller.workout.discard({ id: WORKOUT_ID }),
        ).rejects.toMatchObject({ code: 'CONFLICT' });
    });
});

it('adds a set that still has to be done', async () => {
    vi.spyOn(PrSyncService.prototype, 'resolveExerciseId').mockResolvedValue(
        EXERCISE_ID,
    );
    const { caller, queries } = callerWith((query) =>
        writeTable(query) === 'sadranl_lifting_set' ? [{ id: WORKOUT_ID }] : [],
    );
    await caller.set.create({
        reps: 5,
        type: 'working',
        weightKg: 100,
        workoutExerciseId: WORKOUT_EXERCISE_ID,
    });
    const insert = queries.find((query) =>
        /^insert into "sadranl_lifting_set"/i.test(query.text),
    );
    if (insert === undefined) throw new Error('no set was added');
    expect(insertedColumnValues(insert, 'completed_at')).toEqual(['default']);
});

it('gives no record to a set that is not done', async () => {
    const { database, queries } = createFakeDatabase((query) =>
        readTable(query) === 'sadranl_lifting_set'
            ? [
                  {
                      completed_at: null,
                      id: WORKOUT_ID,
                      reps: 5,
                      type: 'working',
                      weight_kg: 300,
                  },
              ]
            : [],
    );
    await new PrSyncService(database).syncExercise(USER_ID, EXERCISE_ID);
    expect(
        queries.some(({ text }) =>
            text.startsWith('insert into "sadranl_lifting_personal_record"'),
        ),
    ).toBe(false);
});

describe('the list of workouts', () => {
    it('adds the totals of the own workouts that are listed', async () => {
        const { caller, queries } = callerWith((query) =>
            readTable(query) === 'sadranl_lifting_workout'
                ? [{ id: WORKOUT_ID, started_at: EARLIER }]
                : [],
        );
        const [workout] = await caller.workout.list({});
        expect(workout).toMatchObject({
            id: WORKOUT_ID,
            recordCount: 0,
            setCount: 0,
            volumeKg: 0,
        });
        const [list, totals] = queries;
        if (list === undefined || totals === undefined)
            throw new Error('expected two queries');
        assertUserScopedWhere(list, USER_ID);
        expect(totals.params).toEqual([WORKOUT_ID]);
        expect(totals.text).toMatch(/group by/i);
    });
});

it('measures goals with the sets and weights of the user alone', async () => {
    const { caller, queries } = callerWith(() => []);
    await expect(caller.goal.progress()).resolves.toEqual({
        bodyweight: null,
        exercises: [],
    });
    expect(queries).toHaveLength(2);
    for (const query of queries) assertUserScopedWhere(query, USER_ID);
});

describe('sets that were never ticked off', () => {
    const range = { from: EARLIER, to: NOW };

    it('do not count in the totals of the list of workouts', async () => {
        const { caller, queries } = callerWith((query) =>
            readTable(query) === 'sadranl_lifting_workout'
                ? [{ id: WORKOUT_ID, started_at: EARLIER }]
                : [],
        );
        await caller.workout.list({});
        expect(setQueryOf(queries)).toContain('"completed_at" is not null');
    });

    it.each([
        ['volumePerMuscle', () => range],
        ['frequencyHeatmap', () => range],
        ['e1rmTrend', () => ({ exerciseId: EXERCISE_ID, ...range })],
    ] as const)('do not count in %s', async (procedure, input) => {
        const { caller, queries } = callerWith(() => []);
        await caller.analytics[procedure](input() as never);
        expect(setQueryOf(queries)).toContain('"completed_at" is not null');
    });
});
