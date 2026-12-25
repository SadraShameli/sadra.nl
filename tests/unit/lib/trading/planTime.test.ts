import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';
import { planDateTime } from '~/lib/trading/planTime';

const english = localeFormat(Locale.English);

describe('the time of a trade', () => {
    it('is written in New York time in winter, with the name of the zone', () => {
        expect(planDateTime(english, '2026-12-24T14:54:00Z')).toBe(
            '24 Dec 2026, 09:54 ET',
        );
    });

    it('follows daylight saving in summer', () => {
        expect(planDateTime(english, '2026-07-01T14:54:00Z')).toBe(
            '1 Jul 2026, 10:54 ET',
        );
    });

    it('keeps the New York day when it is already tomorrow in Europe', () => {
        expect(planDateTime(english, new Date('2026-12-25T02:05:00Z'))).toBe(
            '24 Dec 2026, 21:05 ET',
        );
    });

    it('writes midnight as 00:00', () => {
        expect(planDateTime(english, '2026-12-25T05:00:00Z')).toBe(
            '25 Dec 2026, 00:00 ET',
        );
    });

    it('uses the Dutch month names in Dutch', () => {
        expect(
            planDateTime(localeFormat(Locale.Dutch), '2026-05-06T14:00:00Z'),
        ).toBe('6 mei 2026, 10:00 ET');
    });
});
