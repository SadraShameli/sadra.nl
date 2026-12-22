import { describe, expect, it } from 'vitest';

import {
    ARM_REST_YAW,
    armYawAt,
    grooveRadius,
    LABEL_RADIUS,
    RECORD_RADIUS,
    shareAtRadius,
    shortestTurn,
    stylusAt,
} from '~/lib/site/record/recordGroove';

function stylusRadius(yaw: number): number {
    const { x, y } = stylusAt(yaw);
    return Math.hypot(x, y);
}

describe('recordGroove', () => {
    it('puts the stylus on the groove that belongs to the moment in the song', () => {
        for (const share of [0, 0.25, 0.5, 0.75, 1]) {
            const radius = grooveRadius(share);
            expect(stylusRadius(armYawAt(radius))).toBeCloseTo(radius);
            expect(shareAtRadius(radius)).toBeCloseTo(share);
        }
    });

    it('keeps the song between the label and the edge of the record', () => {
        expect(grooveRadius(0)).toBeLessThan(RECORD_RADIUS);
        expect(grooveRadius(1)).toBeGreaterThan(LABEL_RADIUS);
        expect(shareAtRadius(RECORD_RADIUS)).toBe(0);
        expect(shareAtRadius(LABEL_RADIUS)).toBe(1);
    });

    it('rests the arm in front of the pivot, clear of the record', () => {
        expect(stylusRadius(ARM_REST_YAW)).toBeGreaterThan(RECORD_RADIUS + 0.3);
        expect(stylusAt(armYawAt(1)).y).toBeLessThan(0);
    });

    it('follows the finger the short way around', () => {
        expect(shortestTurn(3.1, -3.1)).toBeCloseTo(Math.PI * 2 - 6.2);
        expect(shortestTurn(-3.1, 3.1)).toBeCloseTo(6.2 - Math.PI * 2);
        expect(shortestTurn(0.2, 0.5)).toBeCloseTo(0.3);
    });
});
