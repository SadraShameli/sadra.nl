import { expect, it, vi } from 'vitest';

import { liftingExerciseRouter } from '~/server/api/routers/lifting/exercise';
import { createCallerFactory } from '~/server/api/trpc';

import { createFakeDatabase, readTable, writeTable } from '../fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const schema = await import('~/server/db/schemas/lifting');
    return { db: {}, ...schema };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));

const EXERCISE = {
    equipment: 'barbell',
    force: 'push',
    mechanic: 'compound',
    name: 'Barbell Bench Press',
    primaryMuscle: 'chest',
} as const;

function callerWith(slugs: readonly string[]) {
    const { database, queries } = createFakeDatabase((query) => {
        if (readTable(query) !== null) return slugs.map((slug) => ({ slug }));
        return [{ id: 'new', slug: 'new' }];
    });
    const caller = createCallerFactory(liftingExerciseRouter)({
        db: database,
        headers: new Headers(),
        session: { user: { id: 'lifter', role: 'user' } } as never,
    });
    const written = () =>
        queries.find((query) => writeTable(query) !== null) ?? {
            params: [],
            text: '',
        };
    return { caller, written };
}

it('gives an own exercise another address than the library exercise with that name', async () => {
    const { caller, written } = callerWith([
        'barbell-bench-press',
        'barbell-bench-press-2',
    ]);
    await caller.createCustom(EXERCISE);
    expect(written().params).toContain('barbell-bench-press-3');
});

it('keeps the plain address when it is free', async () => {
    const { caller, written } = callerWith([]);
    await caller.createCustom(EXERCISE);
    expect(written().params).toContain('barbell-bench-press');
});

it('does not wipe the fields an edit leaves out', async () => {
    const { caller, written } = callerWith([]);
    await caller.updateCustom({
        ...EXERCISE,
        id: '00000000-0000-4000-8000-000000000020',
    });
    const { text } = written();
    expect(text).toContain('"name"');
    for (const column of [
        'instructions',
        'video_url',
        'image_url',
        'default_rest_seconds',
    ]) {
        expect(text).not.toContain(`"${column}"`);
    }
});
