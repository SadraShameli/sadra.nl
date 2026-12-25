import { describe, expect, it } from 'vitest';

import { DeviceSignal, deviceSignalAt } from '~/lib/sensors/DeviceSignal';

const NOW = new Date('2026-12-25T12:00:00Z');

function minutesAgo(minutes: number): Date {
    return new Date(NOW.getTime() - minutes * 60_000);
}

describe('deviceSignalAt', () => {
    it.each([
        ['has never sent anything', null, 60, DeviceSignal.Never],
        ['sent a moment ago', minutesAgo(1), 60, DeviceSignal.Online],
        ['missed a few short reports', minutesAgo(9), 60, DeviceSignal.Online],
        ['is silent for longer', minutesAgo(11), 60, DeviceSignal.Offline],
        ['reports every hour', minutesAgo(170), 3600, DeviceSignal.Online],
        [
            'missed three hourly reports',
            minutesAgo(181),
            3600,
            DeviceSignal.Offline,
        ],
        ['has no interval', minutesAgo(5), 0, DeviceSignal.Online],
    ])(
        'judges a device that %s',
        (_case, lastSentAt, registerIntervalSeconds, expected) => {
            expect(
                deviceSignalAt(NOW, { lastSentAt, registerIntervalSeconds }),
            ).toBe(expected);
        },
    );
});
