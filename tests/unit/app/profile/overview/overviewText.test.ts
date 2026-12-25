import { describe, expect, it } from 'vitest';

import { relativeDayLabel } from '~/app/[locale]/(dashboard)/profile/_components/overview/overviewText';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

const NOW = new Date(2026, 11, 23, 14, 0);
const ENGLISH = textIn(Locale.English, 'profile.overview');
const DUTCH = textIn(Locale.Dutch, 'profile.overview');

describe('overview text', () => {
    it('labels days', () => {
        expect(relativeDayLabel(ENGLISH, '2026-12-23', NOW)).toBe('Today');
        expect(relativeDayLabel(ENGLISH, new Date(2026, 11, 22), NOW)).toBe(
            '22 Dec',
        );
    });

    it('counts sets in singular and plural', () => {
        expect(ENGLISH.t('lifting.sets', { count: 1 })).toBe('1 set');
        expect(ENGLISH.t('lifting.sets', { count: 1200 })).toBe('1,200 sets');
        expect(DUTCH.t('lifting.sets', { count: 1200 })).toBe('1.200 sets');
    });
});
