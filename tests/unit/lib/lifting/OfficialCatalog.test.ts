import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
    loadOfficialExercises,
    loadOfficialPrograms,
} from '~/lib/lifting/OfficialCatalog';

const { read } = vi.hoisted(() => ({
    read: vi.fn<(query: string) => Promise<{ rows: unknown[] }>>(),
}));

vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('next/server', () => ({ connection: () => Promise.resolve() }));

vi.mock('~/server/db', async () => {
    const { drizzle } = await import('drizzle-orm/pg-proxy');
    const lifting = await import('~/server/db/schemas/lifting');
    return { ...lifting, db: drizzle((query) => read(query)) };
});

const CONNECTION_TIMEOUT = 'Connection terminated due to connection timeout';

describe('official lifting catalog', () => {
    beforeEach(() => {
        read.mockReset();
        read.mockResolvedValue({ rows: [] });
    });

    it.each([
        ['exercises', loadOfficialExercises, { aliases: {}, rows: [] }],
        ['programs', loadOfficialPrograms, []],
    ])(
        'reads the %s again when the first connection took too long',
        async (_, load, expected) => {
            read.mockRejectedValueOnce(new Error(CONNECTION_TIMEOUT));

            await expect(load()).resolves.toEqual(expected);
        },
    );

    it.each([
        ['exercises', loadOfficialExercises],
        ['programs', loadOfficialPrograms],
    ])('reports another failure of the %s at once', async (_, load) => {
        read.mockRejectedValue(new Error('permission denied'));

        await expect(load()).rejects.toThrow('Failed query');
    });
});
