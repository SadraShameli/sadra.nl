import { describe, expect, it } from 'vitest';

import { activeMetricAt } from '~/app/(app)/_components/home/sensor/sensorProgress';
import { CandleShutter } from '~/lib/site/CandleShutter';
import {
    CLOSING_MINUTE,
    OPENING_MINUTE,
    sessionTime,
} from '~/lib/site/SessionClock';

describe('sessionTime', () => {
    it('prints New York session times', () => {
        expect(sessionTime(OPENING_MINUTE)).toBe('09:30');
        expect(sessionTime(OPENING_MINUTE + 65)).toBe('10:35');
        expect(sessionTime(CLOSING_MINUTE)).toBe('16:00');
    });

    it('never leaves the trading session', () => {
        expect(sessionTime(0)).toBe('09:30');
        expect(sessionTime(CLOSING_MINUTE + 30)).toBe('16:00');
    });
});

describe('CandleShutter', () => {
    it('draws the same strips for the same seed, so server and browser agree', () => {
        expect(new CandleShutter(31, 14).strips).toEqual(
            new CandleShutter(31, 14).strips,
        );
    });

    it('keeps every split and delay inside the frame', () => {
        const { strips } = new CandleShutter(5, 40);
        for (const { delay, split } of strips) {
            expect(split).toBeGreaterThanOrEqual(0.22);
            expect(split).toBeLessThanOrEqual(0.78);
            expect(delay).toBeGreaterThanOrEqual(0);
            expect(delay).toBeLessThanOrEqual(1);
        }
    });
});

describe('activeMetricAt', () => {
    it('walks through temperature, humidity and loudness', () => {
        expect([0, 0.41, 0.42, 0.65, 0.66, 1].map(activeMetricAt)).toEqual([
            0, 0, 1, 1, 2, 2,
        ]);
    });
});
