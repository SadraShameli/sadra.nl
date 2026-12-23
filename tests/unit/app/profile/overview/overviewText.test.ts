import { describe, expect, it } from 'vitest';

import {
    dayTabLabel,
    firstNameOf,
    greetingAt,
    prepProgressText,
    relativeDayLabel,
    timeSpanLabel,
} from '~/app/[locale]/(dashboard)/profile/_components/overview/overviewText';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

const NOW = new Date(2026, 11, 23, 14, 0);
const ENGLISH = textIn(Locale.English, 'profile.overview');
const DUTCH = textIn(Locale.Dutch, 'profile.overview');

describe('overview text', () => {
    it.each([
        [0, 'Good evening'],
        [5, 'Good morning'],
        [11, 'Good morning'],
        [12, 'Good afternoon'],
        [17, 'Good afternoon'],
        [18, 'Good evening'],
    ])('greets at %i:00 with %s', (hour, greeting) => {
        const part = greetingAt(new Date(2026, 11, 23, hour));
        expect(ENGLISH.t(`greetings.${part}`)).toBe(greeting);
    });

    it('names the prep day when it is not the day of the viewer', () => {
        const progress = { done: 3, now: NOW, total: 7 };
        expect(
            prepProgressText(ENGLISH, { ...progress, date: '2026-12-23' }),
        ).toBe('3 of 7 done today.');
        expect(
            prepProgressText(ENGLISH, { ...progress, date: '2026-12-22' }),
        ).toBe('3 of 7 done for 22 Dec.');
        expect(
            prepProgressText(DUTCH, { ...progress, date: '2026-12-22' }),
        ).toBe('Voor 22 dec.: 3 van de 7 gedaan.');
    });

    it('takes the first name', () => {
        expect(firstNameOf('  Ada Lovelace ')).toBe('Ada');
        expect(firstNameOf('')).toBe('');
    });

    it('labels days', () => {
        expect(dayTabLabel(ENGLISH.format, NOW)).toBe('Wed 23');
        expect(relativeDayLabel(ENGLISH, '2026-12-23', NOW)).toBe('Today');
        expect(relativeDayLabel(ENGLISH, new Date(2026, 11, 22), NOW)).toBe(
            '22 Dec',
        );
    });

    it('labels every weekday with its first three letters', () => {
        const labels = Array.from({ length: 7 }, (_, index) =>
            dayTabLabel(ENGLISH.format, new Date(2026, 11, 21 + index)),
        );
        expect(labels).toEqual([
            'Mon 21',
            'Tue 22',
            'Wed 23',
            'Thu 24',
            'Fri 25',
            'Sat 26',
            'Sun 27',
        ]);
        expect(dayTabLabel(DUTCH.format, NOW)).toBe('wo 23');
    });

    it('counts in singular and plural', () => {
        expect(ENGLISH.t('prep.checksLeft', { count: 1 })).toBe('1 check left');
        expect(ENGLISH.t('prep.checksLeft', { count: 0 })).toBe(
            '0 checks left',
        );
        expect(ENGLISH.t('sets', { count: 1200 })).toBe('1,200 sets');
        expect(DUTCH.t('sets', { count: 1200 })).toBe('1.200 sets');
        expect(DUTCH.t('activeSessions', { count: 1 })).toBe(
            '1 actieve sessie',
        );
        expect(DUTCH.t('activeSessions', { count: 2 })).toBe(
            '2 actieve sessies',
        );
    });

    it('labels finished and unfinished spans', () => {
        const start = new Date(2026, 11, 23, 7, 5);
        expect(
            timeSpanLabel(ENGLISH, start, new Date(2026, 11, 23, 8, 20)),
        ).toBe('07:05 to 08:20');
        expect(timeSpanLabel(ENGLISH, start, null)).toBe('07:05, not finished');
    });
});
