import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '~/app/(app)/api/accounting/run/route';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

import type { FakeRow, IssuedQuery } from './fakeDatabase';

const API_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const FILE_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3302';

const fake = vi.hoisted(() => ({
    credentials: [] as Record<string, unknown>[],
    queries: [] as IssuedQuery[],
}));

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    const { createFakeDatabase } = await import('./fakeDatabase');
    const { database, queries } = createFakeDatabase((query): FakeRow[] => {
        if (query.text.startsWith('insert')) return [{ id: 'run-1' }];
        return fake.credentials.filter(({ id }) => query.params.includes(id));
    });
    fake.queries = queries;
    return { ...databaseSchema, db: database };
});
vi.mock('~/lib/auth/server', () => ({
    getServerSession: () =>
        Promise.resolve({ user: { id: 'root-1', role: 'root' } }),
}));
vi.mock('~/lib/observability/logger', () => ({
    captureError: vi.fn(),
    logger: { warn: vi.fn() },
}));
vi.mock('~/lib/observability/rate-limit', () => ({
    isWithinRateLimit: () => Promise.resolve(true),
}));
vi.mock('~/lib/crypto/secrets', () => ({
    openSecret: () => Promise.reject(new Error('The operation failed')),
}));

const inEnglish = errorTextIn(Locale.English);

async function errorsOf(body: object): Promise<string[]> {
    const response = await POST(
        new NextRequest('http://localhost/api/accounting/run', {
            body: JSON.stringify({ startDate: '2026-01-01', ...body }),
            method: 'POST',
        }),
    );
    const text = await response.text();
    return text
        .split('\n\n')
        .filter((chunk) => chunk.startsWith('data:'))
        .map(
            (chunk) =>
                JSON.parse(chunk.slice(5)) as {
                    level?: string;
                    message: string;
                },
        )
        .filter(({ level }) => level === 'error')
        .map(({ message }) => inEnglish(message));
}

function savedImport(): string {
    const insert = fake.queries.find(({ text }) => text.startsWith('insert'));
    return insert?.params.map(String).join('\n') ?? '';
}

describe('an import with a source that cannot be read', () => {
    beforeEach(() => {
        fake.credentials = [];
        fake.queries.length = 0;
    });

    it.each([
        [
            'whose key cannot be opened',
            { ciphertext: 'sealed', id: API_ID, kind: 'wise', meta: {} },
            'The transactions of Wise could not be read. The stored key could not be opened. Edit the connection and fill in a new key.',
        ],
        [
            'without a key',
            { ciphertext: null, id: API_ID, kind: 'wise', meta: {} },
            'The transactions of Wise could not be read. The connection “Wise” has no key. Add one under Connections.',
        ],
        [
            'that was deleted',
            { id: 'another' },
            'A chosen source does not exist any more, so its transactions were not read. Reload this page.',
        ],
        [
            'that is no source',
            { ciphertext: 'sealed', id: API_ID, kind: 'moneybird', meta: {} },
            'The connection “moneybird” has no transactions to read, so it was skipped.',
        ],
    ])('reports a source %s', async (_name, credential, message) => {
        fake.credentials = [credential];

        expect(await errorsOf({ apiCredentialIds: [API_ID] })).toEqual([
            message,
        ]);
        expect(savedImport()).toContain(`"failedSourceIds":["${API_ID}"]`);
    });

    it('remembers with the import that a file could not be read', async () => {
        fake.credentials = [{ id: FILE_ID, kind: 'rise' }];
        const errors = await errorsOf({
            files: [{ content: 'a,b', credentialId: FILE_ID }],
        });
        expect(errors).toHaveLength(1);
        expect(errors[0]).toContain(
            'The file of Rise (CSV) could not be read.',
        );
        expect(savedImport()).toContain(`"failedSourceIds":["${FILE_ID}"]`);
    });

    it('remembers which sources were chosen, also those that failed', async () => {
        await errorsOf({
            apiCredentialIds: [API_ID],
            files: [{ content: 'a,b', credentialId: FILE_ID }],
        });
        expect(savedImport()).toContain(
            `"sourceIds":${JSON.stringify([API_ID, FILE_ID])}`,
        );
    });

    it('reports a file whose source was deleted', async () => {
        expect(
            await errorsOf({
                files: [{ content: 'a,b', credentialId: FILE_ID }],
            }),
        ).toEqual([
            'A chosen source for a file does not exist any more, so its file was not read. Reload this page.',
        ]);
    });
});
