import { type inferRouterOutputs } from '@trpc/server';
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import { GET as getDeviceRecordingsRoute } from '~/app/(app)/api/device/[id]/recording/route';
import { GET as getLocationRecordingsRoute } from '~/app/(app)/api/location/[id]/recording/route';
import { GET as getRecordingsRoute } from '~/app/(app)/api/recording/route';
import { deviceRouter } from '~/server/api/routers/iot/device';
import { locationRouter } from '~/server/api/routers/iot/location';
import { recordingsRouter } from '~/server/api/routers/iot/recording';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    createFakeDatabase,
    type FakeRow,
    type IssuedQuery,
} from '../fakeDatabase';

type DeviceInput = Parameters<TestCaller['device']['getDeviceRecordings']>[0];
type LocationInput = Parameters<
    TestCaller['location']['getLocationRecordings']
>[0];
type TestCaller = ReturnType<typeof createTestCaller>;

const current = vi.hoisted((): { caller: null | TestCaller } => ({
    caller: null,
}));

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', () => ({ db: {} }));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));
vi.mock('~/trpc/server', () => ({
    caller: {
        get recording() {
            return readers().recording;
        },
    },
}));
vi.mock('~/server/iot/IotPublicReads', () => ({
    readPublicDeviceRecordings: (input: DeviceInput) =>
        readers().device.getDeviceRecordings(input),
    readPublicLocationRecordings: (input: LocationInput) =>
        readers().location.getLocationRecordings(input),
}));

const LIMIT_MAX = 500;
const PARENT_ROW: FakeRow = {
    created_at: new Date('2026-01-01T00:00:00Z'),
    device_id: 42,
    id: 3,
    location_id: 9,
    location_name: 'Home',
    loudness_threshold: 80,
    name: 'Home',
    register_interval: 60,
};

function createTestCaller(
    database: ReturnType<typeof createFakeDatabase>['database'],
) {
    return createCallerFactory(
        createTRPCRouter({
            device: deviceRouter,
            location: locationRouter,
            recording: recordingsRouter,
        }),
    )({ db: database, headers: new Headers(), session: null });
}

function limitOf(query: IssuedQuery): unknown {
    const match = /\blimit \$(\d+)/i.exec(query.text);
    return match?.[1] ? query.params[Number(match[1]) - 1] : undefined;
}

function readers(): TestCaller {
    if (!current.caller) throw new Error('setup() must run before a route');
    return current.caller;
}

function recordingQuery(queries: IssuedQuery[]): IssuedQuery {
    const [match, ...rest] = queries.filter((query) =>
        query.text.includes('from "sadranl_recording"'),
    );
    expect(rest).toHaveLength(0);
    if (!match) throw new Error('Expected exactly one recording query');
    return match;
}

function setup() {
    const { database, queries } = createFakeDatabase((query) =>
        /from "sadranl_(?:location|device)"/.test(query.text)
            ? [PARENT_ROW]
            : [],
    );
    const caller = createTestCaller(database);
    current.caller = caller;
    return { caller, queries };
}

beforeEach(() => {
    current.caller = null;
});

const PAGE = { cursor: 50, limit: 10 };

const LISTS: [
    string,
    (caller: TestCaller, page: Partial<typeof PAGE>) => Promise<unknown>,
][] = [
    ['recording.getRecordings', (c, page) => c.recording.getRecordings(page)],
    [
        'recording.getRecordingsNoFile',
        (c, page) => c.recording.getRecordingsNoFile(page),
    ],
    [
        'device.getDeviceRecordings',
        (c, page) =>
            c.device.getDeviceRecordings({
                ...page,
                device: { device_id: 42 },
            }),
    ],
    [
        'location.getLocationRecordings',
        (c, page) =>
            c.location.getLocationRecordings({ ...page, location_id: 9 }),
    ],
];

describe.each(LISTS)('%s bounds', (_name, list) => {
    it('returns the newest recordings up to the hard maximum by default', async () => {
        const { caller, queries } = setup();
        await list(caller, {});
        const query = recordingQuery(queries);
        expect(query.text).toMatch(/order by (?:"\w+"\.)?"id" desc/i);
        expect(limitOf(query)).toBe(LIMIT_MAX);
    });

    it('pages with a cursor and a caller-chosen limit', async () => {
        const { caller, queries } = setup();
        await list(caller, PAGE);
        const query = recordingQuery(queries);
        expect(query.text).toMatch(/"id" < \$\d+/);
        expect(query.params).toContain(PAGE.cursor);
        expect(limitOf(query)).toBe(PAGE.limit);
    });

    it('rejects a limit above the hard maximum', async () => {
        const { caller } = setup();
        await expect(
            list(caller, { limit: LIMIT_MAX + 1 }),
        ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    });
});

const ROUTES: [string, (query: string) => Promise<Response>][] = [
    [
        '/api/recording',
        (query) =>
            getRecordingsRoute(
                new NextRequest(`http://localhost/api/recording${query}`),
            ),
    ],
    [
        '/api/device/[id]/recording',
        (query) =>
            getDeviceRecordingsRoute(
                new NextRequest(
                    `http://localhost/api/device/42/recording${query}`,
                ),
                { params: Promise.resolve({ id: '42' }) },
            ),
    ],
    [
        '/api/location/[id]/recording',
        (query) =>
            getLocationRecordingsRoute(
                new NextRequest(
                    `http://localhost/api/location/9/recording${query}`,
                ),
                { params: Promise.resolve({ id: '9' }) },
            ),
    ],
];

describe.each(ROUTES)('GET %s bounds', (_name, get) => {
    it('forwards limit and cursor and still returns a JSON array', async () => {
        const { queries } = setup();
        const response = await get('?limit=5&cursor=10');
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual([]);
        const query = recordingQuery(queries);
        expect(limitOf(query)).toBe(5);
        expect(query.params).toContain(10);
    });

    it('rejects a limit above the hard maximum with 400', async () => {
        setup();
        const response = await get('?limit=100000');
        expect(response.status).toBe(400);
    });
});

describe('public recording list types', () => {
    it('do not claim the audio file or the duration are present', () => {
        type DeviceRecording = NonNullable<
            Extract<
                inferRouterOutputs<
                    typeof deviceRouter
                >['getDeviceRecordings']['data'],
                unknown[]
            >
        >[number];
        type LocationRecording = NonNullable<
            Extract<
                inferRouterOutputs<
                    typeof locationRouter
                >['getLocationRecordings']['data'],
                unknown[]
            >
        >[number];
        expectTypeOf<DeviceRecording>().not.toHaveProperty('file');
        expectTypeOf<LocationRecording>().not.toHaveProperty('file');
        expectTypeOf<LocationRecording>().not.toHaveProperty(
            'duration_seconds',
        );
    });
});
