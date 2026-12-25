import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getRecordingRoute } from '~/app/(app)/api/recording/[id]/route';
import { recordingsRouter } from '~/server/api/routers/iot/recording';

import { createFakeDatabase, type FakeRow } from '../fakeDatabase';

const current = vi.hoisted((): { database: object } => ({ database: {} }));

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', () => ({
    db: new Proxy(
        {},
        {
            get: (_target, key) =>
                Reflect.get(current.database, key) as unknown,
        },
    ),
}));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
    getServerSession: () => Promise.resolve({ user: { id: 'u1' } }),
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));
vi.mock('~/lib/observability/logger', () => ({ captureError: vi.fn() }));
vi.mock('~/trpc/server', () => ({ caller: {} }));

const AUDIO = Buffer.from([1, 2, 3, 4]);

async function download(rows: FakeRow[]): Promise<Response> {
    current.database = createFakeDatabase(() => rows).database;
    return getRecordingRoute(
        new NextRequest('http://localhost/api/recording/7'),
        { params: Promise.resolve({ id: '7' }) },
    );
}

beforeEach(() => {
    current.database = {};
});

describe('recording audio', () => {
    it('is not reachable through a tRPC procedure', () => {
        expect(Object.keys(recordingsRouter)).not.toContain('getRecording');
    });

    it('is downloadable as a WAV file', async () => {
        const response = await download([
            { file: AUDIO, file_name: 'Oct 1, 2026 - 10.00.wav' },
        ]);
        expect(response.status).toBe(200);
        expect(response.headers.get('Content-Type')).toBe('audio/wav');
        expect(response.headers.get('Content-Disposition')).toBe(
            'attachment; filename="Oct 1, 2026 - 10.00.wav"',
        );
        expect(Buffer.from(await response.arrayBuffer())).toEqual(AUDIO);
    });

    it.each(['Regen ☔.wav', 'a"b.wav', 'a\r\nb.wav'])(
        'is downloadable after a rename to %j',
        async (file_name) => {
            const response = await download([{ file: AUDIO, file_name }]);
            expect(response.status).toBe(200);
            expect(response.headers.get('Content-Disposition')).not.toContain(
                'a"b',
            );
        },
    );

    it('adds the file ending to a name without one', async () => {
        const response = await download([
            { file: AUDIO, file_name: 'Door bell' },
        ]);
        expect(response.headers.get('Content-Disposition')).toBe(
            'attachment; filename="Door bell.wav"',
        );
    });

    it('answers 404 to an unknown id', async () => {
        const response = await download([]);
        expect(response.status).toBe(404);
        expect(await response.json()).toMatchObject({
            error: 'Recording id 7 not found',
        });
    });
});
