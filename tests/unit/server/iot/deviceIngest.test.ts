import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET as getDevicesRoute } from '~/app/(app)/api/device/route';
import { POST as postReadingRoute } from '~/app/(app)/api/reading/route';
import { POST as postRecordingRoute } from '~/app/(app)/api/recording/[id]/route';
import { MAX_RECORDING_BYTES } from '~/lib/schemas/api';
import { deviceRouter } from '~/server/api/routers/iot/device';
import { readingRouter } from '~/server/api/routers/iot/reading';
import { recordingsRouter } from '~/server/api/routers/iot/recording';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    createFakeDatabase,
    FakeDatabaseError,
    type FakeRow,
    insertedColumnValues,
    type IssuedQuery,
    readTable,
    writeTable,
} from '../fakeDatabase';

const warn = vi.hoisted(() => vi.fn());

const current = vi.hoisted(
    (): { caller: Record<string, unknown>; database: object } => ({
        caller: {},
        database: {},
    }),
);

vi.mock('next/cache', () => ({
    cacheLife: vi.fn(),
    cacheTag: vi.fn(),
    revalidateTag: vi.fn(),
}));
vi.mock(import('next/server'), async (importOriginal) => ({
    ...(await importOriginal()),
    connection: vi.fn(),
}));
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
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));
vi.mock('~/lib/observability/logger', () => ({
    captureError: vi.fn(),
    logger: { warn },
}));
vi.mock('~/server/api/root', () => ({ createCaller: vi.fn() }));
vi.mock('~/trpc/server', () => ({
    caller: new Proxy(
        {},
        { get: (_target, key) => Reflect.get(current.caller, key) as unknown },
    ),
}));

const DEVICE_ROW: FakeRow = {
    device_id: 42,
    id: 7,
    location_id: 3,
    loudness_threshold: 0,
    name: 'Kitchen',
};
const DEVICE_TABLE = 'sadranl_device';
const MAPPING_TABLE = 'sadranl_sensors_to_devices';
const READING_TABLE = 'sadranl_reading';
const SENSORS: FakeRow[] = [
    { id: 1, name: 'Temperature', unit: 'c' },
    { id: 2, name: 'Humidity', unit: '%' },
];
const AUTHORIZED = { authorization: 'Bearer shdev_test' };
const INTERNAL_ERROR = {
    error: 'Something went wrong on our side. Try again.',
};

function oversizedStream(): { body: ReadableStream; pulled: () => number } {
    const chunk = new Uint8Array(1024 * 1024);
    let pulled = 0;
    return {
        body: new ReadableStream({
            pull(controller) {
                pulled += chunk.length;
                if (pulled > MAX_RECORDING_BYTES * 2) controller.close();
                else controller.enqueue(chunk);
            },
        }),
        pulled: () => pulled,
    };
}

async function postReading(
    body: string,
    headers: Record<string, string> = AUTHORIZED,
) {
    const request = new NextRequest('http://localhost/api/reading', {
        body,
        headers,
        method: 'POST',
    });
    return { request, response: await postReadingRoute(request) };
}

async function postRecording(
    body: BodyInit,
    headers: Record<string, string> = AUTHORIZED,
    id = '42',
) {
    const request = new NextRequest(`http://localhost/api/recording/${id}`, {
        body,
        headers,
        method: 'POST',
    });
    return {
        request,
        response: await postRecordingRoute(request, {
            params: Promise.resolve({ id }),
        }),
    };
}

function readingOf(sensors: Record<string, number>): string {
    return JSON.stringify({ device_id: 42, sensors });
}

function respondAsDevice(query: IssuedQuery): FakeRow[] {
    if (readTable(query) === DEVICE_TABLE) return [DEVICE_ROW];
    if (query.text.includes(MAPPING_TABLE)) {
        return SENSORS.filter((sensor) => query.params.includes(sensor.id));
    }
    return readTable(query) === 'sadranl_sensor'
        ? [{ id: query.params[0], name: 'Any sensor', unit: 'c' }]
        : [];
}

function setup(respond: (query: IssuedQuery) => FakeRow[] = respondAsDevice) {
    const { database, queries } = createFakeDatabase(respond);
    current.database = database;
    current.caller = createCallerFactory(
        createTRPCRouter({
            device: deviceRouter,
            reading: readingRouter,
            recording: recordingsRouter,
        }),
    )({ db: database, headers: new Headers(AUTHORIZED), session: null });
    return queries;
}

function storedReadings(queries: IssuedQuery[]): IssuedQuery[] {
    return queries.filter((query) => writeTable(query) === READING_TABLE);
}

beforeEach(() => {
    warn.mockReset();
    current.caller = {};
    current.database = {};
});

describe('POST /api/reading', () => {
    it('stores the readings of sensors set up for the device', async () => {
        const queries = setup();
        const { response } = await postReading(
            readingOf({ '1': 20.5, '2': 40 }),
        );
        expect(response.status).toBe(201);
        expect(await response.text()).toBe('');
        expect(storedReadings(queries)).toHaveLength(2);
    });

    it('answers 401 without a token and leaves the body unread', async () => {
        const queries = setup();
        const { request, response } = await postReading(
            readingOf({ '1': 1 }),
            {},
        );
        expect(response.status).toBe(401);
        expect(await response.json()).toEqual({
            error: 'Missing device bearer token',
        });
        expect(request.bodyUsed).toBe(false);
        expect(queries).toHaveLength(0);
    });

    it('answers 401 to a revoked or unknown token', async () => {
        setup(() => []);
        const { response } = await postReading(readingOf({ '1': 1 }));
        expect(response.status).toBe(401);
        expect(await response.json()).toEqual({
            error: 'Invalid or revoked device token',
        });
    });

    it('answers 400 to a body that is not JSON', async () => {
        setup();
        const { response } = await postReading('{"device_id":');
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            error: 'The request body is not valid JSON',
        });
    });

    it('answers 413 to a body far larger than any reading', async () => {
        setup();
        const { response } = await postReading(' '.repeat(1024 * 1024));
        expect(response.status).toBe(413);
    });

    it('keeps the good readings when one sensor is not set up for the device', async () => {
        const queries = setup();
        const { response } = await postReading(
            readingOf({ '1': 20.5, '2': 40, '9': 3 }),
        );
        expect(response.status).toBe(201);
        expect(await response.json()).toEqual({ skipped_sensor_ids: [9] });
        const stored = storedReadings(queries);
        expect(
            stored.flatMap((query) => insertedColumnValues(query, 'sensor_id')),
        ).toEqual([1, 2]);
        expect(warn).toHaveBeenCalledExactlyOnceWith(
            'Skipped readings of sensors that are not set up for the device',
            { deviceId: DEVICE_ROW.device_id, sensorIds: [9] },
        );
    });

    it('answers 403 when no sensor of the report belongs to the device', async () => {
        const queries = setup();
        const { response } = await postReading(readingOf({ '8': 1, '9': 3 }));
        expect(response.status).toBe(403);
        expect(await response.json()).toMatchObject({
            error: 'No sensor in the report is set up for this device',
        });
        expect(storedReadings(queries)).toHaveLength(0);
    });

    it('looks the mapping up by the authenticated device row', async () => {
        const queries = setup();
        await postReading(readingOf({ '1': 20.5, '2': 40 }));
        const mapping = queries.filter((query) =>
            query.text.includes(MAPPING_TABLE),
        );
        expect(mapping).toHaveLength(1);
        expect(mapping[0]?.text).toMatch(/"device_id" = \$\d+/);
        expect(mapping[0]?.params).toContain(DEVICE_ROW.id);
        expect(mapping[0]?.params).not.toContain(DEVICE_ROW.device_id);
    });

    it.each(['abc', '1.5', '-1', '0', '', '99999999999'])(
        'answers 400 to the sensor key %j',
        async (key) => {
            setup();
            const { response } = await postReading(readingOf({ [key]: 1 }));
            expect(response.status).toBe(400);
        },
    );

    it('answers 400 to more sensors than a device can have', async () => {
        setup();
        const sensors = Object.fromEntries(
            Array.from({ length: 33 }, (_, index) => [String(index + 1), 1]),
        );
        const { response } = await postReading(readingOf(sensors));
        expect(response.status).toBe(400);
    });

    it('answers 400 to a value the column cannot hold', async () => {
        setup();
        const { response } = await postReading(readingOf({ '1': 1e39 }));
        expect(response.status).toBe(400);
    });

    it.each([DEVICE_TABLE, MAPPING_TABLE])(
        'hides the SQL when the query on %s fails',
        async (table) => {
            setup((query) => {
                if (query.text.includes(`"${table}"`)) {
                    throw new FakeDatabaseError('08006', 'secret-host');
                }
                return respondAsDevice(query);
            });
            const { response } = await postReading(readingOf({ '1': 1 }));
            expect(response.status).toBe(500);
            expect(await response.json()).toEqual(INTERNAL_ERROR);
        },
    );
});

describe('POST /api/recording/[id]', () => {
    it('answers 401 without a token and leaves the body unread', async () => {
        setup();
        const { request, response } = await postRecording('audio', {});
        expect(response.status).toBe(401);
        expect(request.bodyUsed).toBe(false);
    });

    it('answers 403 to the token of another device and leaves the body unread', async () => {
        setup();
        const { request, response } = await postRecording(
            'audio',
            AUTHORIZED,
            '43',
        );
        expect(response.status).toBe(403);
        expect(await response.json()).toMatchObject({
            error: 'Token does not match the device in the payload',
        });
        expect(request.bodyUsed).toBe(false);
    });

    it('trusts a declared length over the limit without reading the body', async () => {
        setup();
        const { request, response } = await postRecording('audio', {
            ...AUTHORIZED,
            'content-length': String(MAX_RECORDING_BYTES + 1),
        });
        expect(response.status).toBe(413);
        expect(request.bodyUsed).toBe(false);
    });

    it('stops reading an undeclared body once it passes the limit', async () => {
        setup();
        const { body, pulled } = oversizedStream();
        const request = new NextRequest('http://localhost/api/recording/42', {
            body,
            duplex: 'half',
            headers: AUTHORIZED,
            method: 'POST',
        });
        const response = await postRecordingRoute(request, {
            params: Promise.resolve({ id: '42' }),
        });
        expect(response.status).toBe(413);
        expect(pulled()).toBeLessThan(MAX_RECORDING_BYTES * 1.5);
    });

    it('answers 400 to an empty body', async () => {
        setup();
        const { response } = await postRecording('');
        expect(response.status).toBe(400);
        expect(await response.json()).toMatchObject({ error: 'Invalid input' });
    });

    it('answers 400 with the reason when the audio is not a WAV file', async () => {
        setup();
        const { response } = await postRecording('not a wav file');
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            error: 'WAV: missing RIFF marker',
        });
    });
});

describe('GET /api/device', () => {
    it('answers 401 to an anonymous caller', async () => {
        setup();
        const response = await getDevicesRoute();
        expect(response.status).toBe(401);
        expect(await response.json()).toEqual({ error: 'UNAUTHORIZED' });
    });
});
