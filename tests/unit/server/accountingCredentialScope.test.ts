import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '~/app/(app)/api/accounting/post/route';
import { errorText } from '~/lib/i18n/ErrorText';
import { accountingRouter } from '~/server/api/routers/accounting';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import type { IssuedQuery } from './fakeDatabase';
import { assertUserScopedWhere } from './fakeDatabase';

const ROOT_ID = 'root-1';
const CREDENTIAL_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const fake = vi.hoisted(() => ({
    openSecret: vi.fn(() => Promise.resolve('secret')),
    queries: [] as IssuedQuery[],
    session: {
        user: { email: 'root@x.test', id: 'root-1', role: 'root' },
    },
}));

vi.mock('next/server', async (importOriginal) => {
    const stubs = await import('~tests/unit/app/nextRequestStubs');
    return stubs.nextServerWithoutAfter(importOriginal);
});
vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    const { createFakeDatabase } = await import('./fakeDatabase');
    const { database, queries } = createFakeDatabase(() => [
        {
            ciphertext: 'sealed',
            id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
            kind: 'moneybird',
            meta: {},
            user_id: 'root-1',
        },
    ]);
    fake.queries = queries;
    return { ...databaseSchema, db: database };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
    getServerSession: () => Promise.resolve(fake.session),
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));
vi.mock('~/lib/observability/rate-limit', () => ({
    isWithinRateLimit: () => Promise.resolve(true),
}));
vi.mock('~/lib/crypto/secrets', () => ({ openSecret: fake.openSecret }));
vi.mock('~/lib/accounting/runner', () => ({ runPush: () => [] }));
vi.mock('~/lib/accounting/credentials/server', () => ({
    getCredentialTest: () => () =>
        Promise.resolve({ detail: 'Connected', ok: true }),
}));

function expectOwnRowsOnly(): void {
    const keyed = fake.queries.filter(({ text }) => !text.startsWith('insert'));
    expect(keyed.length).toBeGreaterThan(1);
    for (const query of keyed) assertUserScopedWhere(query, ROOT_ID);
}

beforeEach(() => {
    fake.queries.length = 0;
});

describe('queries keyed on an accounting credential', () => {
    const { accounting } = createCallerFactory(
        createTRPCRouter({ accounting: accountingRouter }),
    )(async () => {
        const { db } = await import('~/server/db');
        return { db, headers: new Headers(), session: fake.session as never };
    });

    it('stay within the user when a run is posted', async () => {
        const response = await POST(
            new NextRequest('http://localhost/api/accounting/post', {
                body: JSON.stringify({
                    accountingCredentialId: CREDENTIAL_ID,
                    runId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
                }),
                method: 'POST',
            }),
        );
        expect(response.status).toBe(200);
        expect(fake.queries.at(-1)?.text).toMatch(/^update/u);
        expectOwnRowsOnly();
    });

    it('stay within the user when a credential is tested', async () => {
        const result = await accounting.credentials.test({ id: CREDENTIAL_ID });
        expect(result.ok).toBe(true);
        expectOwnRowsOnly();
    });

    it('ask for a new key when the stored one cannot be opened', async () => {
        fake.openSecret.mockRejectedValueOnce(new Error('bad seal'));
        await expect(
            accounting.credentials.test({ id: CREDENTIAL_ID }),
        ).rejects.toMatchObject({
            code: 'BAD_REQUEST',
            message: errorText('accounting.keyUnreadable'),
        });
    });

    it('stay within the user when earlier imports are checked', async () => {
        await accounting.runs.unread({ credentialId: CREDENTIAL_ID });
        expect(
            fake.queries.some(({ params }) => params.includes(CREDENTIAL_ID)),
        ).toBe(true);
        expectOwnRowsOnly();
    });

    it('stay within the user when a rule is created', async () => {
        await accounting.rules.create({
            credentialId: CREDENTIAL_ID,
            direction: 'OUT',
            display: 'Shop',
            ledger: { id: '1', label: 'Costs' },
            match: 'shop',
            taxCode: 'GEEN',
        });
        expectOwnRowsOnly();
    });
});
