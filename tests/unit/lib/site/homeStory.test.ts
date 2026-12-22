import { describe, expect, it } from 'vitest';

import {
    activeMetricAt,
    metricPositionAt,
} from '~/app/(app)/_components/home/sensor/sensorProgress';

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
