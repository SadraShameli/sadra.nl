import { describe, expect, it } from 'vitest';

import {
    BandLabelSide,
    LANE_TICKS,
    laneBand,
    lanePosition,
} from '~/app/[locale]/(dashboard)/profile/_components/overview/laneGeometry';

function at(day: number, hour: number, minute = 0): Date {
    return new Date(2026, 11, day, hour, minute);
}

describe('lane geometry', () => {
    it('runs from 06:00 to 24:00', () => {
        expect(LANE_TICKS.map(({ hour }) => hour)).toEqual([
            6, 9, 12, 15, 18, 21, 24,
        ]);
        expect(lanePosition(at(23, 6), at(23, 0))).toBe(0);
        expect(lanePosition(at(23, 15), at(23, 0))).toBe(50);
    });

    it('puts an early entry on the left edge', () => {
        expect(lanePosition(at(23, 3, 30), at(23, 3))).toBe(0);
    });

    it('draws a finished workout from start to end', () => {
        const band = laneBand(at(23, 15), at(23, 18));
        expect(band.start).toBe(50);
        expect(band.width).toBeCloseTo(16.67, 1);
        expect(band.labelSide).toBe(BandLabelSide.Before);
    });

    it('ends a workout past midnight at the right edge', () => {
        const band = laneBand(at(23, 23), at(24, 1));
        expect(band.start + band.width).toBeCloseTo(100);
        expect(band.start).toBeCloseTo(94.4, 1);
    });

    it('labels a day-long workout inside its band', () => {
        expect(laneBand(at(23, 7), at(23, 23)).labelSide).toBe(
            BandLabelSide.Inside,
        );
    });

    it.each([
        ['before 06:00', at(23, 4), at(23, 5)],
        ['across 06:00', at(23, 5), at(23, 7)],
        ['just before midnight', at(23, 23, 55), at(24, 0, 10)],
        ['several days', at(23, 12), at(25, 12)],
        ['unfinished in the morning', at(23, 4), null],
        ['unfinished at night', at(23, 23, 50), null],
        ['zero minutes', at(23, 12), at(23, 12)],
    ])('stays visible and inside the lane: %s', (_, startedAt, endedAt) => {
        const { start, width } = laneBand(startedAt, endedAt);
        expect(start).toBeGreaterThanOrEqual(0);
        expect(width).toBeGreaterThanOrEqual(2);
        expect(start + width).toBeLessThanOrEqual(100);
    });
});
