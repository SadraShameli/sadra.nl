import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { readTypedDate } from '~/lib/i18n/typedDate';

const MONTHS = Array.from(
    { length: 12 },
    (_, month) => `2026-${String(month + 1).padStart(2, '0')}-09`,
);

describe('readTypedDate', () => {
    it.each(Object.values(Locale))(
        'reads back what it shows in %s',
        (locale) => {
            for (const isoDate of MONTHS) {
                expect(readTypedDate(localeFormat(locale).date(isoDate))).toBe(
                    isoDate,
                );
            }
        },
    );

    it.each([
        '24-12-2026',
        '24/12/2026',
        '24.12.2026',
        '2026-12-24',
        ' 24  DEC 2026 ',
        '24 dec. 2026',
        '24 december 2026',
        'Dec 24, 2026',
    ])('reads %s', (text) => {
        expect(readTypedDate(text)).toBe('2026-12-24');
    });

    it.each([
        '',
        '24',
        '24 dec',
        '31-02-2026',
        '12/24/2026',
        '24 xyz 2026',
        '1-1-26',
        '-5',
    ])('refuses "%s"', (text) => {
        expect(readTypedDate(text)).toBeNull();
    });
});
