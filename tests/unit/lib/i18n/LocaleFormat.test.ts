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
        expect(plainSpaces(dutch.currency(-1234.5, 2))).toBe('-$ 1.234,50');
        expect(english.compactCurrency(1500)).toBe('$1.5K');
        expect(plainSpaces(dutch.compactCurrency(1500))).toBe('$ 1,5K');
    });

    it('writes a short number of at most five characters below a million', () => {
        for (const [value, inEnglish, inDutch] of [
            [-777, '-777', '-777'],
            [999.6, '1K', '1K'],
            [-1234, '-1.2K', '-1,2K'],
            [10_900, '11K', '11K'],
            [-12_345, '-12K', '-12K'],
            [2_500_000, '2.5M', '2,5M'],
        ] as const) {
            expect(english.compactNumber(value)).toBe(inEnglish);
            expect(dutch.compactNumber(value)).toBe(inDutch);
        }
    });

    it('writes ratios, percentages and R with the decimal sign of the reader', () => {
        expect([english.percent(0.123), dutch.percent(0.123)]).toEqual([
            '12%',
            '12%',
        ]);
        expect([english.r(1.5), dutch.r(1.5)]).toEqual(['+1.5R', '+1,5R']);
        expect([english.ratio(2.25), dutch.ratio(2.25)]).toEqual([
            '2.25:1',
            '2,25:1',
        ]);
        expect([english.count(12_345), dutch.count(12_345)]).toEqual([
            '12,345',
            '12.345',
        ]);
    });

    it('writes an exact number with every digit it has', () => {
        expect([english.exact(1234.5678), dutch.exact(1234.5678)]).toEqual([
            '1,234.5678',
            '1.234,5678',
        ]);
        expect(english.exact(10_000)).toBe('10,000');
    });

    it('rounds percentages, R, ratios, days and compact money the way toFixed does', () => {
        for (let count = 0; count <= 2000; count += 1) {
            const share = count / 2000;
            const points = share * 100;
            const digits = Number(points.toFixed(1)) < 10 ? 1 : 0;
            const rounded = Number(points.toFixed(digits));
            expect(english.percent(share)).toBe(`${String(rounded)}%`);
        }
        expect(english.days(12.35)).toBe('12.3 days');
        expect(english.r(1.005)).toBe('+1R');
        expect(english.ratio(1.005)).toBe('1:1');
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
        for (const value of [1.005, 2.675, 0.125, -1.45]) {
            expect(english.fixed(value, 2)).toBe(value.toFixed(2));
        }
        expect(dutch.fixed(1234.5, 2)).toBe('1.234,50');
    });

    it('never prints a negative zero', () => {
        expect(english.percent(-0)).toBe('0%');
        expect(english.currency(-0)).toBe('$0');
    });

    it('puts the sign in front of the currency in both languages', () => {
        expect(plainSpaces(dutch.currency(-153))).toBe('-$ 153');
        expect(plainSpaces(dutch.signedCurrency(1350))).toBe('+$ 1.350');
        expect(plainSpaces(dutch.euros(-5324.57))).toBe('-€ 5.324,57');
        expect(english.signedCurrency(-0.2)).toBe('$0');
    });

    it('writes days, points, scores and multiples the same way everywhere', () => {
        expect([english.days(1), dutch.days(60)]).toEqual([
            '1 day',
            '60 dagen',
        ]);
        expect([
            english.percentPoints(0.1),
            dutch.percentPoints(-0.067),
        ]).toEqual(['+10 points', '-6,7 procentpunt']);
        expect(english.score(84.7)).toBe('84/100');
        expect(dutch.multiple(1.5)).toBe('1,5×');
        expect(english.withUnit('56', '%')).toBe('56%');
        expect(english.withUnit('21.4', '°C')).toBe('21.4 °C');
    });

    it('names a whole month instead of its first and last day', () => {
        expect(english.dateRange('2025-11-01', '2025-11-30')).toBe('Nov 2025');
        expect(dutch.monthTitle('2026-12-01')).toBe('December 2026');
        expect(dutch.weekdayDateTitle('2026-12-24')).toBe(
            'Donderdag 24 dec 2026',
        );
    });

    it('writes the size in a plan name as the reader writes money', () => {
        const label = '$50K · EOD trailing';
        expect(english.planName(label)).toBe(label);
        expect(dutch.planName(label)).toBe('$\u{A0}50K · EOD trailing');
        expect(dutch.planName('Test → PRO')).toBe('Test → PRO');
        expect(dutch.planName('LucidPro (no DLL)')).toBe(
            'LucidPro (geen daglimiet)',
        );
        expect(english.planName('Rapid Pro (DLL Add-On)')).toBe(
            'Rapid Pro (daily limit)',
        );
    });

    it('writes a period with the month and year only where they differ', () => {
        expect(dutch.dateRange('2026-12-19', '2026-12-25')).toBe(
            '19 t/m 25 dec 2026',
        );
        expect(english.dateRange('2026-12-19', '2026-12-25')).toBe(
            '19 to 25 Dec 2026',
        );
        expect(dutch.dateRange('2026-11-28', '2026-12-04')).toBe(
            '28 nov t/m 4 dec 2026',
        );
    });

    it('joins a long date and a time with a word of its own', () => {
        const moment = new Date('2026-12-24T00:10:00Z');
        expect(english.longUtcDateTime(moment)).toBe(
            '24 December 2026 at 00:10',
        );
        expect(dutch.longUtcDateTime(moment)).toBe('24 december 2026 om 00:10');
    });

    it('names months and weekdays in the language of the reader', () => {
        expect(english.weekdayDate('2026-03-01')).toBe('Sunday 1 Mar 2026');
        expect(dutch.weekdayDate('2026-03-01')).toBe('zondag 1 mrt 2026');
        expect(dutch.dateRange('2026-07-20', '2026-10-18')).toBe(
            '20 jul t/m 18 okt 2026',
        );
    });

    it('has its own word for a missing value and its own list ending', () => {
        expect(dutch.optionalPercent(null)).toBe('n.v.t.');
        expect(english.optionalPercent(null)).toBe('n/a');
        expect(dutch.conjunctionList(['a', 'b', 'c'])).toBe('a, b en c');
    });

    it('writes dollars the same way in every tool and keeps other dollars apart', () => {
        const dutch = localeFormat(Locale.Dutch);
        expect(dutch.amount(-3400.5, 'USD')).toBe(dutch.currency(-3400.5, 2));
        expect(dutch.amount(-3400.5, 'CAD')).not.toBe(
            dutch.amount(-3400.5, 'USD'),
        );
    });
});
