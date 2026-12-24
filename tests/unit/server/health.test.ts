import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '~/app/(app)/api/health/route';

const mocks = vi.hoisted(() => ({ captureError: vi.fn(), execute: vi.fn() }));

vi.mock(import('next/server'), async (importOriginal) => ({
    ...(await importOriginal()),
    connection: vi.fn(),
}));
vi.mock('~/server/db', () => ({ db: { execute: mocks.execute } }));
vi.mock('~/lib/observability/logger', () => ({
    captureError: mocks.captureError,
}));

beforeEach(() => {
    mocks.captureError.mockReset();
    mocks.execute.mockReset();
});

describe('GET /api/health', () => {
    it('reports a failed database check without the driver message', async () => {
        const failure = new Error('connect ECONNREFUSED db.internal:5432');
        mocks.execute.mockRejectedValue(failure);
        const response = await GET();
        expect(response.status).toBe(503);
        expect(await response.json()).toMatchObject({
            checks: { db: 'fail' },
            status: 'degraded',
        });
        expect(mocks.captureError).toHaveBeenCalledExactlyOnceWith(failure, {
            tag: 'health.db',
        });
    });

    it('reports a healthy database', async () => {
        mocks.execute.mockResolvedValue(undefined);
        const response = await GET();
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
            checks: { db: 'ok' },
            status: 'ok',
        });
    });
});
