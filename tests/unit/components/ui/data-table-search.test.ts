import { describe, expect, it } from 'vitest';

import { isFoundBySearch } from '~/components/ui/data-table-search';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

function isFound(value: unknown, query: string, locale = Locale.English) {
    return isFoundBySearch(value, query, localeFormat(locale).date);
}

describe('the table search', () => {
    it('finds an amount as it is written on the screen, in cents and in euros', () => {
        expect(isFound(100_000, '$1,000')).toBe(true);
        expect(isFound(137_615, '1,376.15')).toBe(true);
        expect(isFound(1376.5, '€ 1.376,50', Locale.Dutch)).toBe(true);
        expect(isFound(20_000, '$1,000')).toBe(false);
    });

    it('finds a date by its month, stored as text or as a timestamp', () => {
        expect(isFound('2026-12-24', '24 dec')).toBe(true);
        expect(isFound(Date.UTC(2026, 11, 24, 12), 'dec 2026')).toBe(true);
        expect(isFound(new Date(2026, 11, 24), 'Dec')).toBe(true);
    });

    it('never matches the digits of a timestamp nobody sees', () => {
        expect(isFound(1_798_113_600_000, '1798')).toBe(false);
    });

    it('finds text whatever its case, and nothing in a missing value', () => {
        expect(isFound('Tradeify', 'TRADE')).toBe(true);
        expect(isFound(undefined, 'trade')).toBe(false);
        expect(isFound(12, 'trade')).toBe(false);
    });
});
