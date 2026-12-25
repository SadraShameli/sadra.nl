import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getDeviceRecordingsRoute } from '~/app/(app)/api/device/[id]/recording/route';
import { GET as getLocationRecordingsRoute } from '~/app/(app)/api/location/[id]/recording/route';
import {
    GET as getRecordingRoute,
    POST as postRecordingRoute,
} from '~/app/(app)/api/recording/[id]/route';
import { GET as getRecordingsRoute } from '~/app/(app)/api/recording/route';
import { deviceRouter } from '~/server/api/routers/iot/device';
import { locationRouter } from '~/server/api/routers/iot/location';
import { recordingsRouter } from '~/server/api/routers/iot/recording';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    createFakeDatabase,
    type FakeRow,
    type IssuedQuery,
    readTable,
    writeTable,
} from '../fakeDatabase';

type Session = null | { user: { email: string; id: string; role: string } };

const current = vi.hoisted(
    (): { caller: object; database: object; session: unknown } => ({
        caller: {},
        database: {},
        session: null,
    }),
);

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
    getServerSession: () => Promise.resolve(current.session),
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));
vi.mock('~/lib/observability/logger', () => ({ captureError: vi.fn() }));
vi.mock('~/trpc/server', () => ({
    caller: new Proxy(
        {},
        { get: (_target, key) => Reflect.get(current.caller, key) as unknown },
    ),
}));

const VISITOR: Session = null;
const MEMBER: Session = {
    user: { email: 'someone@example.com', id: 'u1', role: 'user' },
};
const AUDIO = Buffer.from([1, 2, 3, 4]);
const RECORDING_TABLE = 'sadranl_recording';
const ROWS: Readonly<Record<string, FakeRow>> = {
    [RECORDING_TABLE]: {
        created_at: new Date('2026-10-01T10:00:00Z'),
        device_id: 7,
        file: AUDIO,
        file_name: 'clip.wav',
        id: 11,
        location_id: 3,
    },
    sadranl_device: { device_id: 42, id: 7, location_id: 3, name: 'Kitchen' },
    sadranl_location: { id: 3, location_id: 9, name: 'Home' },
};

function createTestCaller(
    database: ReturnType<typeof createFakeDatabase>['database'],
    session: Session,
) {
    return createCallerFactory(
        createTRPCRouter({
            device: deviceRouter,
            location: locationRouter,
            recording: recordingsRouter,
        }),
    )({
        db: database,
        headers: new Headers({ authorization: 'Bearer shdev_test' }),
        session: session as never,
    });
}

function recordingQueries(queries: IssuedQuery[]): IssuedQuery[] {
    return queries.filter((query) => query.text.includes(RECORDING_TABLE));
}

function setup(session: Session) {
    const { database, queries } = createFakeDatabase((query) => {
        const row = ROWS[readTable(query) ?? ''];
        return row ? [row] : [];
    });
    const caller = createTestCaller(database, session);
    current.caller = caller;
    current.database = database;
    current.session = session;
    return { caller, queries };
}

function silentWav(): Buffer {
    const samples = 800;
    const wav = Buffer.alloc(44 + samples * 2);
    wav.write('RIFF', 0);
    wav.writeUInt32LE(wav.length - 8, 4);
    wav.write('WAVEfmt ', 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(8000, 24);
    wav.writeUInt32LE(16_000, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write('data', 36);
    wav.writeUInt32LE(samples * 2, 40);
    return wav;
}

beforeEach(() => {
    current.caller = {};
    current.database = {};
    current.session = null;
});

const PROCEDURES: [
    string,
    (caller: ReturnType<typeof createTestCaller>) => Promise<unknown>,
][] = [
    [
        'recording.getRecordingNoFile',
        (c) => c.recording.getRecordingNoFile({ id: 11 }),
    ],
    ['recording.getRecordings', (c) => c.recording.getRecordings()],
    ['recording.getRecordingsNoFile', (c) => c.recording.getRecordingsNoFile()],
    [
        'device.getDeviceRecordings',
        (c) => c.device.getDeviceRecordings({ device: { device_id: 42 } }),
    ],
    [
        'location.getLocationRecordings',
        (c) => c.location.getLocationRecordings({ location_id: 9 }),
    ],
];

describe.each(PROCEDURES)('%s', (_name, read) => {
    it('refuses a visitor before it looks up a recording', async () => {
        const { caller, queries } = setup(VISITOR);
        await expect(read(caller)).rejects.toMatchObject({
            code: 'UNAUTHORIZED',
        });
        expect(queries).toHaveLength(0);
    });

    it('answers anyone who is logged in', async () => {
        const { caller, queries } = setup(MEMBER);
        await expect(read(caller)).resolves.toBeDefined();
        expect(recordingQueries(queries)).toHaveLength(1);
    });
});

function request(path: string, headers?: Record<string, string>) {
    return new NextRequest(`http://localhost${path}`, { headers });
}

const ROUTES: [string, () => Promise<Response>, number][] = [
    [
        '/api/recording/[id]',
        () =>
            getRecordingRoute(request('/api/recording/11'), {
                params: Promise.resolve({ id: '11' }),
            }),
        200,
    ],
    [
        '/api/recording/[id] with a range',
        () =>
            getRecordingRoute(
                request('/api/recording/11', { range: 'bytes=0-1' }),
                { params: Promise.resolve({ id: '11' }) },
            ),
        206,
    ],
    [
        '/api/recording/[id] with a range past the file',
        () =>
            getRecordingRoute(
                request('/api/recording/11', { range: 'bytes=900-' }),
                { params: Promise.resolve({ id: '11' }) },
            ),
        416,
    ],
    [
        '/api/recording',
        () => getRecordingsRoute(request('/api/recording')),
        200,
    ],
    [
        '/api/device/[id]/recording',
        () =>
            getDeviceRecordingsRoute(request('/api/device/42/recording'), {
                params: Promise.resolve({ id: '42' }),
            }),
        200,
    ],
    [
        '/api/location/[id]/recording',
        () =>
            getLocationRecordingsRoute(request('/api/location/9/recording'), {
                params: Promise.resolve({ id: '9' }),
            }),
        200,
    ],
];

describe.each(ROUTES)('GET %s', (_name, get, status) => {
    it('answers 401 to a visitor before it looks up a recording', async () => {
        const { queries } = setup(VISITOR);
        const response = await get();
        expect(response.status).toBe(401);
        expect(await response.json()).toEqual({ error: 'Log in to continue' });
        expect(queries).toHaveLength(0);
    });

    it('answers anyone who is logged in, and is never stored by a shared cache', async () => {
        setup(MEMBER);
        const response = await get();
        expect(response.status).toBe(status);
        expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    });
});

it('still stores the upload of a device that has a key but no login', async () => {
    const { queries } = setup(VISITOR);
    const body = new Uint8Array(silentWav());
    const response = await postRecordingRoute(
        new NextRequest('http://localhost/api/recording/42', {
            body,
            headers: { authorization: 'Bearer shdev_test' },
            method: 'POST',
        }),
        { params: Promise.resolve({ id: '42' }) },
    );
    expect(response.status).toBe(201);
    expect(
        queries.filter((query) => writeTable(query) === RECORDING_TABLE),
    ).toHaveLength(1);
});

it('keeps the sensor readings public', async () => {
    const { caller } = setup(VISITOR);
    await expect(
        caller.device.getDeviceReadings({ device: { device_id: 42 } }),
    ).resolves.toEqual({ data: [] });
    await expect(
        caller.location.getLocationReadings({ location: { location_id: 9 } }),
    ).resolves.toEqual({ data: [] });
});
