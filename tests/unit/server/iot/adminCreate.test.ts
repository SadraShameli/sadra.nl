import { describe, expect, it, vi } from 'vitest';

import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { readingRouter } from '~/server/api/routers/iot/reading';
import { recordingsRouter } from '~/server/api/routers/iot/recording';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    createFakeDatabase,
    type FakeRow,
    readTable,
    writeTable,
} from '../fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', () => ({ db: {} }));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

const english = errorTextIn(Locale.English);

const ADMIN = {
    user: { email: 'admin@x.test', id: 'admin-1', role: 'admin' },
};
const DEVICE: FakeRow = { id: 7, location_id: 3, name: 'Kitchen' };
const NOT_WAV = Buffer.from('not a wav file').toString('base64');

function adminCaller(rows: FakeRow[]) {
    return callerOn(createFakeDatabase(() => rows).database);
}

function callerOn(database: ReturnType<typeof createFakeDatabase>['database']) {
    return createCallerFactory(
        createTRPCRouter({
            reading: readingRouter,
            recording: recordingsRouter,
        }),
    )({
        db: database,
        headers: new Headers(),
        session: ADMIN as never,
    });
}

describe('admin creates with bad input', () => {
    it('name the missing device', async () => {
        const caller = adminCaller([]);
        const message = errorText('sensorHub.deviceNotFoundById', { id: '7' });
        expect(english(message)).toBe('Device 7 was not found.');
        const missing = { code: 'NOT_FOUND', message };
        await expect(
            caller.reading.createAdmin({ deviceId: 7, sensorId: 1, value: 1 }),
        ).rejects.toMatchObject(missing);
        await expect(
            caller.recording.createAdmin({ deviceId: 7, fileBase64: NOT_WAV }),
        ).rejects.toMatchObject(missing);
    });

    it('refuse a reading for a sensor the device does not have', async () => {
        const message = errorText('sensorHub.sensorNotOnDevice', {
            device: 'Kitchen',
            id: '9',
        });
        expect(english(message)).toBe('Sensor 9 is not set up for Kitchen');
        const { database, queries } = createFakeDatabase((query) =>
            readTable(query) === 'sadranl_device' ? [DEVICE] : [],
        );
        await expect(
            callerOn(database).reading.createAdmin({
                deviceId: 7,
                sensorId: 9,
                value: 1,
            }),
        ).rejects.toMatchObject({
            code: 'BAD_REQUEST',
            message,
        });
        expect(queries.some((query) => writeTable(query) !== null)).toBe(false);
    });

    it('say why an uploaded file is not usable audio', async () => {
        await expect(
            adminCaller([DEVICE]).recording.createAdmin({
                deviceId: 7,
                fileBase64: NOT_WAV,
            }),
        ).rejects.toMatchObject({
            code: 'BAD_REQUEST',
            message: 'WAV: missing RIFF marker',
        });
    });
});
