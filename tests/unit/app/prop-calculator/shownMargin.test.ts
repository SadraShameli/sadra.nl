import { describe, expect, it } from 'vitest';

import { shownMargin } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/shownMargin';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

describe('shownMargin', () => {
    it.each(Object.values(Locale))(
        'leaves out a margin that rounds to nothing (%s)',
        (locale) => {
            const format = localeFormat(locale);
            for (const margin of [
                format.currency(0.2),
                format.percent(0.0001),
                format.number(0.001, 2),
                null,
            ]) {
                expect(shownMargin(format, margin)).toBeNull();
            }
            for (const margin of [
                format.currency(2),
                format.percent(0.004),
                format.number(0.05, 2),
            ]) {
                expect(shownMargin(format, margin)).toBe(margin);
            }
        },
    );
});
