import { describe, expect, it } from 'vitest';

import {
    dayTabLabel,
    firstNameOf,
    greetingAt,
    prepDayLabel,
    relativeDayLabel,
    timeSpanLabel,
} from '~/app/(dashboard)/profile/_components/overview/overviewText';

const NOW = new Date(2026, 11, 23, 14, 0);

describe('overview text', () => {
    it.each([
        [0, 'Good evening'],
        [5, 'Good morning'],
        [11, 'Good morning'],
        [12, 'Good afternoon'],
        [17, 'Good afternoon'],
        [18, 'Good evening'],
    ])('greets at %i:00 with %s', (hour, greeting) => {
        expect(greetingAt(new Date(2026, 11, 23, hour))).toBe(greeting);
    });

    it('names the prep day when it is not the day of the viewer', () => {
        expect(prepDayLabel('2026-12-23', NOW)).toBe('today');
        expect(prepDayLabel('2026-12-22', NOW)).toBe('for 22 Dec');
    });

    it('takes the first name', () => {
        expect(firstNameOf('  Ada Lovelace ')).toBe('Ada');
        expect(firstNameOf('')).toBe('');
    });

    it('labels days', () => {
        expect(dayTabLabel(NOW)).toBe('Wed 23');
        expect(relativeDayLabel('2026-12-23', NOW)).toBe('Today');
        expect(relativeDayLabel(new Date(2026, 11, 22), NOW)).toBe('22 Dec');
    });

    it('labels finished and unfinished spans', () => {
        const start = new Date(2026, 11, 23, 7, 5);
        expect(timeSpanLabel(start, new Date(2026, 11, 23, 8, 20))).toBe(
            '07:05 to 08:20',
        );
        expect(timeSpanLabel(start, null)).toBe('07:05, not finished');
    });
});
