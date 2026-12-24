import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

const dutch = localeFormat(Locale.Dutch);
const english = localeFormat(Locale.English);

const NO_BREAK_SPACE = '\u{A0}';

function plainSpaces(text: string): string {
    return text.replaceAll(NO_BREAK_SPACE, ' ');
}

describe('LocaleFormat', () => {
    it('writes money with the separators of the reader', () => {
        expect(english.currency(1234.5, 2)).toBe('$1,234.50');
        expect(plainSpaces(dutch.currency(1234.5, 2))).toBe('$ 1.234,50');
        expect(english.currency(-1234.5, 2)).toBe('-$1,234.50');
        expect(plainSpaces(dutch.currency(-1234.5, 2))).toBe('$ -1.234,50');
        expect(english.compactCurrency(1500)).toBe('$1.5K');
        expect(plainSpaces(dutch.compactCurrency(1500))).toBe('$ 1,5K');
    });

    it('writes ratios, percentages and R with the decimal sign of the reader', () => {
        expect([english.percent(0.123), dutch.percent(0.123)]).toEqual([
            '12.3%',
            '12,3%',
        ]);
        expect([english.r(1.5), dutch.r(1.5)]).toEqual(['+1.50R', '+1,50R']);
        expect([english.ratio(2.25), dutch.ratio(2.25)]).toEqual([
            '2.25x',
            '2,25x',
        ]);
        expect([english.count(12_345), dutch.count(12_345)]).toEqual([
            '12,345',
            '12.345',
        ]);
    });

    it('writes an exact number ungrouped with every digit it has', () => {
        expect([english.exact(1234.5678), dutch.exact(1234.5678)]).toEqual([
            '1234.5678',
            '1234,5678',
        ]);
        expect(english.exact(10_000)).toBe('10000');
    });

    it('rounds percentages, R, ratios, days and compact money the way toFixed does', () => {
        for (let count = 0; count <= 2000; count += 1) {
            const share = count / 2000;
            expect(english.percent(share)).toBe(`${(share * 100).toFixed(1)}%`);
        }
        expect(english.days(12.35)).toBe('12.3 d');
        expect(english.r(1.005)).toBe('+1.00R');
        expect(english.ratio(1.005)).toBe('1.00x');
        expect(english.compactCurrency(1150)).toBe('$1.1K');
        expect(english.compactCurrency(1_365_000)).toBe('$1.36M');
        expect(plainSpaces(dutch.compactCurrency(1150))).toBe('$ 1,1K');
    });

    it('sorts numbered names by their number', () => {
        const names = ['Week 10', 'Week 2', 'week 1'];
        for (const { collator } of [english, dutch]) {
            expect(names.toSorted((a, b) => collator.compare(a, b))).toEqual([
                'week 1',
                'Week 2',
                'Week 10',
            ]);
        }
    });

    it('rounds a fixed number the way toFixed does', () => {
        for (const value of [1.005, 2.675, 0.125, -1.45, 1234.5]) {
            expect(english.fixed(value, 2)).toBe(value.toFixed(2));
        }
        expect(dutch.fixed(1234.5, 2)).toBe('1234,50');
    });

    it('never prints a negative zero', () => {
        expect(english.percent(-0)).toBe('0.0%');
        expect(english.currency(-0)).toBe('$0');
    });

    it('names months and weekdays in the language of the reader', () => {
        expect(english.weekdayDate('2026-03-01')).toBe('Sunday 1 Mar 2026');
        expect(dutch.weekdayDate('2026-03-01')).toBe('zondag 1 mrt. 2026');
        expect(dutch.dateRange('2026-07-20', '2026-10-18')).toBe(
            '20 jul. – 18 okt. 2026',
        );
    });

    it('has its own word for a missing value and its own list ending', () => {
        expect(dutch.optionalPercent(null)).toBe('n.v.t.');
        expect(english.optionalPercent(null)).toBe('n/a');
        expect(dutch.conjunctionList(['a', 'b', 'c'])).toBe('a, b en c');
    });
});
