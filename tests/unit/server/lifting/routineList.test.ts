import { expect, it, vi } from 'vitest';

import { liftingRoutineRouter } from '~/server/api/routers/lifting/routine';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    assertUserScopedWhere,
    createFakeDatabase,
    type FakeRow,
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
const BLOCKS = [{ exerciseSlug: 'barbell-squat', sets: 3 }];

function routineRow(id: string, blocks: unknown): FakeRow {
    return {
        blocks,
        created_at: '2026-10-01T09:00:00.000Z',
        id,
        name: id,
        sort_order: 0,
        updated_at: '2026-10-01T09:00:00.000Z',
        user_id: USER_ID,
    };
}

it('lists every routine and marks the one whose exercises cannot be read', async () => {
    const { database, queries } = createFakeDatabase(() => [
        routineRow('good', BLOCKS),
        routineRow('null blocks', null),
        routineRow('older blocks', [{ slug: 'barbell-squat' }]),
    ]);
    const call = createCallerFactory(
        createTRPCRouter({ routine: liftingRoutineRouter }),
    )({
        db: database,
        headers: new Headers(),
        session: { user: { id: USER_ID, role: 'user' } } as never,
    });

    const routines = await call.routine.list();

    expect(routines.map((routine) => routine.blocks)).toEqual([
        BLOCKS,
        null,
        null,
    ]);
    const [query] = queries;
    if (query === undefined) throw new Error('no query issued');
    assertUserScopedWhere(query, USER_ID);
});
