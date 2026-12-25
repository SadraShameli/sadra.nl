import { describe, expect, it, vi } from 'vitest';

import { GET } from '~/app/(app)/profile/resume/[name]/pdf/route';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    return { ...databaseSchema, db: {} };
});
vi.mock('~/lib/auth/server', () => ({
    getServerSession: vi.fn(() => Promise.resolve(null)),
}));

const NOT_FOUND_DIGEST = 'NEXT_HTTP_ERROR_FALLBACK;404';

describe('the resume PDF route', () => {
    it.each(['cv=abc', 'letter=abc', 'download=maybe&cv=abc'])(
        'answers a malformed ?%s with a 404, not an error',
        async (query) => {
            const response = GET(
                new Request(
                    `https://sadra.nl/profile/resume/sadra/pdf?${query}`,
                ),
                { params: Promise.resolve({ name: 'sadra' }) },
            );

            await expect(response).rejects.toMatchObject({
                digest: NOT_FOUND_DIGEST,
            });
        },
    );
});
