import { describe, expect, it } from 'vitest';

import { DEFAULT_WINDOWS } from '~/lib/trading/defaults';
import { planClock, windowAt, windowTimes } from '~/lib/trading/planWindows';

const [first, second] = DEFAULT_WINDOWS;

function at(iso: string) {
    const found = windowAt(DEFAULT_WINDOWS, new Date(iso));
    return (
        found && {
            id: found.window.id,
            isOpen: found.isOpen,
            start: found.start.toISOString(),
        }
    );
}

describe('the trading hours of a plan as moments', () => {
    it('follow the clock of New York through its own clock changes', () => {
        expect(windowTimes(first, '2026-03-06').start.toISOString()).toBe(
            '2026-03-06T14:50:00.000Z',
        );
        expect(windowTimes(first, '2026-03-09').start.toISOString()).toBe(
            '2026-03-09T13:50:00.000Z',
        );
        expect(windowTimes(first, '2026-10-30').start.toISOString()).toBe(
            '2026-10-30T13:50:00.000Z',
        );
        expect(windowTimes(first, '2026-11-02').start.toISOString()).toBe(
            '2026-11-02T14:50:00.000Z',
        );
    });

    it('name the next window of the day', () => {
        expect(at('2026-12-24T13:30:00Z')).toEqual({
            id: first.id,
            isOpen: false,
            start: '2026-12-24T14:50:00.000Z',
        });
        expect(at('2026-12-24T15:11:00Z')?.id).toBe(second.id);
    });

    it('count the last minute of a window as inside it', () => {
        expect(at('2026-12-24T15:10:40Z')).toMatchObject({
            id: first.id,
            isOpen: true,
        });
    });

    it('go on to Monday after the last window of Friday', () => {
        expect(at('2026-12-18T21:00:00Z')).toEqual({
            id: first.id,
            isOpen: false,
            start: '2026-12-21T14:50:00.000Z',
        });
        expect(at('2026-12-19T15:00:00Z')?.isOpen).toBe(false);
    });

    it('do not exist without windows', () => {
        expect(windowAt([], new Date('2026-12-24T13:30:00Z'))).toBeNull();
    });

    it('are written in New York time', () => {
        expect(planClock(new Date('2026-12-24T14:50:00Z'))).toBe('09:50');
    });
});
