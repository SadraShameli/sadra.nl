import { describe, expect, it, vi } from 'vitest';

import { accountingRouter } from '~/server/api/routers/accounting';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import { createFakeDatabase } from './fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    const { createFakeDatabase } = await import('./fakeDatabase');
    return { ...databaseSchema, db: createFakeDatabase(() => []).database };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

const CREDENTIAL = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const VALID = '2026-02-01';

const { accounting } = createCallerFactory(
    createTRPCRouter({ accounting: accountingRouter }),
)({
    db: createFakeDatabase(() => []).database,
    headers: new Headers(),
    session: {
        user: { email: 'root@x.test', id: 'root-1', role: 'root' },
    } as never,
});

describe.each(['2026-99-99', '2026-02-30'])('the date %s', (impossible) => {
    it('is refused as a mutation filter', async () => {
        const count = accounting.mutations.count;
        for (const range of [
            { dateFrom: impossible },
            { dateTo: impossible },
        ]) {
            await expect(
                count({ credentialId: CREDENTIAL, ...range }),
            ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
        }
    });

    it('is refused as a transaction filter', async () => {
        const list = accounting.transactions.list;
        for (const range of [
            { from: impossible, to: VALID },
            { from: VALID, to: impossible },
        ]) {
            await expect(
                list({ credentialId: CREDENTIAL, ...range }),
            ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
        }
    });
});
