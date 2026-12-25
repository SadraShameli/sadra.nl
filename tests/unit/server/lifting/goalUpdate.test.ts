import { describe, expect, it, vi } from 'vitest';

import { GOAL_STATUS } from '~/lib/lifting/types';
import { liftingGoalRouter } from '~/server/api/routers/lifting/goal';
import { createCallerFactory } from '~/server/api/trpc';

import {
    assertUserScopedWhere,
    createFakeDatabase,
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
const GOAL_ID = '00000000-0000-4000-8000-000000000071';
const DELETED_EXERCISE_ID = '00000000-0000-4000-8000-000000000072';
const OTHER_EXERCISE_ID = '00000000-0000-4000-8000-000000000073';

const GOAL = {
    exerciseId: DELETED_EXERCISE_ID,
    id: GOAL_ID,
    kind: 'onerepmax',
    targetValue: 100,
} as const;

function callerWithGoal() {
    const { database, queries } = createFakeDatabase((query) =>
        readTable(query) === 'sadranl_lifting_goal'
            ? [{ exercise_id: DELETED_EXERCISE_ID }]
            : [],
    );
    const caller = createCallerFactory(liftingGoalRouter)({
        db: database,
        headers: new Headers(),
        session: { user: { id: USER_ID, role: 'user' } } as never,
    });
    const update = () =>
        queries.find((query) => writeTable(query) === 'sadranl_lifting_goal');
    return { caller, queries, update };
}

describe('changing the status of a goal', () => {
    it.each([GOAL_STATUS.ACTIVE, GOAL_STATUS.PAUSED, GOAL_STATUS.FAILED])(
        'takes the achieved date away when it becomes %s',
        async (status) => {
            const { caller, update } = callerWithGoal();
            await caller.update({ ...GOAL, status });
            expect(update()?.text).toMatch(/"achieved_at" = \$\d+/u);
            expect(update()?.params).toContain(null);
        },
    );

    it('keeps the achieved date when only the target changes', async () => {
        const { caller, update } = callerWithGoal();
        await caller.update(GOAL);
        expect(update()?.text).not.toContain('"achieved_at" =');
    });

    it('works for a goal whose own exercise was deleted', async () => {
        const { caller, queries, update } = callerWithGoal();
        await expect(
            caller.update({ ...GOAL, status: GOAL_STATUS.PAUSED }),
        ).resolves.toEqual({ ok: true });
        expect(update()?.params).toContain(DELETED_EXERCISE_ID);
        for (const query of queries) assertUserScopedWhere(query, USER_ID);
    });

    it('still refuses another exercise that is not found', async () => {
        const { caller, update } = callerWithGoal();
        await expect(
            caller.update({ ...GOAL, exerciseId: OTHER_EXERCISE_ID }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
        expect(update()).toBeUndefined();
    });
});
