import { describe, expect, it } from 'vitest';

import {
    activeMetricAt,
    metricPositionAt,
} from '~/app/(app)/_components/home/sensor/sensorProgress';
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

describe('metricPositionAt', () => {
    it('rests on each metric and glides between them without jumps', () => {
        expect([0, 0.3, 0.52, 0.8, 1].map(metricPositionAt)).toEqual([
            0, 0, 1, 2, 2,
        ]);
        const steps = Array.from({ length: 101 }, (_, step) =>
            metricPositionAt(step / 100),
        );
        for (const [index, position] of steps.slice(1).entries()) {
            const moved = position - (steps[index] ?? 0);
            expect(moved).toBeGreaterThanOrEqual(0);
            expect(moved).toBeLessThan(0.12);
        }
    });

    it('changes over together with the metric on the device', () => {
        expect(metricPositionAt(0.42)).toBeCloseTo(0.5);
        expect(metricPositionAt(0.66)).toBeCloseTo(1.5);
    });
});
