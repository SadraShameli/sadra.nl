import { describe, expect, it } from 'vitest';

import { activeMetricAt } from '~/app/(app)/_components/home/sensor/sensorProgress';
import { CandleShutter } from '~/lib/site/CandleShutter';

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
