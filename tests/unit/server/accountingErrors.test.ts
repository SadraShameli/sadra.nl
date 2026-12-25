import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';
import { accountingRouter } from '~/server/api/routers/accounting';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import { createFakeDatabase } from './fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    return { ...databaseSchema, db: {} };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

const ROOT = { user: { email: 'root@x.test', id: 'root-1', role: 'root' } };
const REVERSED_AMOUNTS = {
    credentialId: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
    direction: 'OUT',
    display: 'Coffee',
    ledger: { id: '1', label: 'Costs' },
    match: 'coffee',
    maxAmount: 5,
    minAmount: 10,
    taxCode: 'GEEN',
};

async function createRule(locale: Locale): Promise<string> {
    const headers = new Headers({
        'Content-Type': 'application/json',
        [LOCALE_HEADER]: locale,
    });
    const { database } = createFakeDatabase(() => []);
    const response = await fetchRequestHandler({
        createContext: () => ({
            db: database,
            headers,
            session: ROOT as never,
        }),
        endpoint: '/api/trpc',
        req: new Request('http://test.local/api/trpc/accounting.rules.create', {
            body: JSON.stringify({ json: REVERSED_AMOUNTS }),
            headers,
            method: 'POST',
        }),
        router: createTRPCRouter({ accounting: accountingRouter }),
    });
    expect(response.status).toBe(400);
    return response.text();
}

describe('a rule the server refuses', () => {
    it('is explained in the language of the reader, never as an encoded key', async () => {
        const english = await createRule(Locale.English);
        const dutch = await createRule(Locale.Dutch);

        expect(english).toContain(
            '“Amount from” must not be higher than “Amount to”',
        );
        expect(dutch).toContain(
            '“Min. bedrag” mag niet hoger zijn dan “Max. bedrag”',
        );
        expect(JSON.parse(dutch)).toHaveProperty(
            'error.json.message',
            expect.not.stringContaining('error-text:'),
        );
    });
});

function editBooking(patch: object) {
    const { database } = createFakeDatabase(() => [{ id: 'run-1' }]);
    const { accounting } = createCallerFactory(
        createTRPCRouter({ accounting: accountingRouter }),
    )({
        db: database,
        headers: new Headers(),
        session: ROOT as never,
    });
    return accounting.runs.updateBooking({
        patch,
        runId: REVERSED_AMOUNTS.credentialId,
        txnId: 'card-1',
    });
}

describe('an edit of a booking that turns a refund into money out', () => {
    it('is refused, because it would be posted with the opposite sign', async () => {
        await expect(
            editBooking({ direction: 'OUT', isRefund: true }),
        ).rejects.toThrow('refundOut');
    });
});
