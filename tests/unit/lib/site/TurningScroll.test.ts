import { describe, expect, it } from 'vitest';

import { TURN_SHARE, TurningScroll } from '~/lib/site/TurningScroll';

const VIEW_HEIGHT = 1000;
const DISTANCE = 3000;
const TURN = VIEW_HEIGHT * TURN_SHARE;

const scroll = new TurningScroll(DISTANCE, VIEW_HEIGHT);

function heightOnScreen(scrolled: number): number {
    const pinned = Math.max(0, -scrolled) - Math.max(0, scrolled - DISTANCE);
    return pinned + scroll.settle(scrolled);
}

describe('TurningScroll', () => {
    it('keeps the first photo under the title until the page holds still', () => {
        expect(scroll.sideways(-VIEW_HEIGHT)).toBe(0);
        expect(scroll.sideways(-TURN)).toBeCloseTo(0);
        expect(scroll.sideways(0)).toBeLessThan(VIEW_HEIGHT * 0.03);
    });

    it('ends with the last photo at the right edge', () => {
        expect(scroll.sideways(DISTANCE + TURN)).toBeCloseTo(DISTANCE);
        expect(scroll.sideways(DISTANCE + VIEW_HEIGHT)).toBe(DISTANCE);
        expect(scroll.settle(DISTANCE / 2)).toBeCloseTo(0);
    });

    it('never changes speed suddenly in either direction', () => {
        const step = 10;
        const positions = Array.from({ length: 520 }, (_, index) => {
            const scrolled = -1100 + index * step;
            return {
                down: heightOnScreen(scrolled),
                sideways: scroll.sideways(scrolled),
            };
        });
        const speeds = positions.slice(1).map((position, index) => ({
            down: (positions[index]?.down ?? 0) - position.down,
            sideways: position.sideways - (positions[index]?.sideways ?? 0),
        }));
        for (const [index, speed] of speeds.slice(1).entries()) {
            const previous = speeds[index] ?? speed;
            expect(Math.abs(speed.down - previous.down)).toBeLessThan(0.55);
            expect(Math.abs(speed.sideways - previous.sideways)).toBeLessThan(
                0.55,
            );
            expect(speed.down + speed.sideways).toBeGreaterThan(9);
        }
    });
});
