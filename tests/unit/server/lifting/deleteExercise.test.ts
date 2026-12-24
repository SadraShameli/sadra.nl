import { describe, expect, it, vi } from 'vitest';

import { errorText } from '~/lib/i18n/ErrorText';
import { liftingExerciseRouter } from '~/server/api/routers/lifting/exercise';
import { createCallerFactory } from '~/server/api/trpc';

import {
    createFakeDatabase,
    readTable,
    TransactionStep,
    transactionSteps,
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

const USER_ID = 'lifting-user';
const EXERCISE_ID = '00000000-0000-4000-8000-000000000020';

function deleteWith(tables: {
    readonly exercise: boolean;
    readonly usage: boolean;
}) {
    const { database, queries } = createFakeDatabase((query) => {
        const table = readTable(query);
        if (table === 'sadranl_lifting_exercise' && tables.exercise) {
            return [{ id: EXERCISE_ID }];
        }
        return table === 'sadranl_lifting_workout_exercise' && tables.usage
            ? [{ id: 'used' }]
            : [];
    });
    const caller = createCallerFactory(liftingExerciseRouter)({
        db: database,
        headers: new Headers(),
        session: {
            user: { email: 'lifter@example.com', id: USER_ID, role: 'user' },
        } as never,
    });
    return { queries, result: caller.deleteCustom({ id: EXERCISE_ID }) };
}

describe('deleting an own exercise', () => {
    it('keeps an exercise that a workout still uses', async () => {
        const { queries, result } = deleteWith({ exercise: true, usage: true });
        await expect(result).rejects.toMatchObject({
            code: 'CONFLICT',
            message: errorText('lifting.exerciseInUse'),
        });
        expect(queries.filter((query) => writeTable(query) !== null)).toEqual(
            [],
        );
        expect(transactionSteps(queries)).toContain(TransactionStep.Rollback);
    });

    it('locks its own row before it looks for workouts, then deletes', async () => {
        const { queries, result } = deleteWith({
            exercise: true,
            usage: false,
        });
        await expect(result).resolves.toEqual({ ok: true });
        const [locked, usage, removed] = queries.filter(
            ({ text }) =>
                readTable({ params: [], text }) ?? text.startsWith('delete'),
        );
        expect(locked?.text).toMatch(/"owner_id" = \$\d+.* for update$/u);
        expect(locked?.params).toContain(USER_ID);
        expect(usage?.text).toContain('"sadranl_lifting_workout_exercise"');
        expect(removed?.text).toMatch(
            /^delete from "sadranl_lifting_exercise"/u,
        );
    });

    it('deletes nothing for an exercise of somebody else', async () => {
        const { queries, result } = deleteWith({
            exercise: false,
            usage: false,
        });
        await expect(result).resolves.toEqual({ ok: true });
        expect(queries.some((query) => writeTable(query) !== null)).toBe(false);
    });
});
