import { describe, expect, it } from 'vitest';

import { TURN_SHARE, TurningScroll } from '~/lib/site/TurningScroll';

const VIEW_HEIGHT = 1000;
const VIEW_WIDTH = 1600;
const DISTANCE = 3000;
const TURN = VIEW_HEIGHT * TURN_SHARE;

const scroll = new TurningScroll(DISTANCE, VIEW_WIDTH, VIEW_HEIGHT);

function heightOnScreen(scrolled: number): number {
    const pinned = Math.max(0, -scrolled) - Math.max(0, scrolled - DISTANCE);
    return pinned + scroll.settle(scrolled);
}

describe('TurningScroll', () => {
    it('moves the row before the page has stopped moving down', () => {
        const before = scroll.sideways(-300) - scroll.sideways(-310);
        expect(before).toBeGreaterThan(3);
        expect(scroll.settle(-300)).toBe(0);
    });

    it('keeps most of the first photo on a narrow phone while it arrives', () => {
        const phone = new TurningScroll(DISTANCE, 390, 844);
        expect(-phone.sideways(-844)).toBeLessThan(390 * 0.35);
    });

    it('starts and ends the steady part exactly at the ends of the row', () => {
        expect(scroll.sideways(TURN)).toBeCloseTo(0);
        expect(scroll.sideways(DISTANCE - TURN)).toBeCloseTo(
            DISTANCE - 2 * TURN,
        );
        expect(scroll.settle(TURN)).toBe(0);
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
            expect(Math.abs(speed.down - previous.down)).toBeLessThan(0.5);
            expect(Math.abs(speed.sideways - previous.sideways)).toBeLessThan(
                0.5,
            );
            expect(speed.down + speed.sideways).toBeGreaterThan(9);
        }
    });
});
