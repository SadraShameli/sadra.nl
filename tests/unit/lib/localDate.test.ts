import { parseISO } from 'date-fns';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { isIsoDateInRange, localIsoDate } from '~/lib/localDate';

afterEach(() => {
    vi.unstubAllEnvs();
});

const ZONES = ['Europe/Amsterdam', 'America/New_York'];

describe.each(ZONES)('a local day in %s', (zone) => {
    it.each([
        ['winter', 2026, 0, 5, '2026-01-05'],
        ['summer', 2026, 4, 31, '2026-05-31'],
    ])('keeps its own date in %s', (_season, year, month, day, iso) => {
        vi.stubEnv('TZ', zone);
        expect(localIsoDate(new Date(year, month, day))).toBe(iso);
        expect(localIsoDate(new Date(year, month, day, 0, 30))).toBe(iso);
        expect(localIsoDate(new Date(year, month, day, 23, 59, 59))).toBe(iso);
        expect(localIsoDate(parseISO(iso))).toBe(iso);
    });

    it('includes the first and the last chosen day and nothing around them', () => {
        vi.stubEnv('TZ', zone);
        const range = {
            from: new Date(2026, 4, 29),
            to: new Date(2026, 4, 31),
        };
        const days = ['28', '29', '30', '31'].map((day) => `2026-05-${day}`);
        expect(
            [...days, '2026-06-01'].filter((day) =>
                isIsoDateInRange(day, range),
            ),
        ).toEqual(['2026-05-29', '2026-05-30', '2026-05-31']);
    });
});

describe('isIsoDateInRange', () => {
    it('is open where no day is chosen', () => {
        expect(isIsoDateInRange('2026-05-31', undefined)).toBe(true);
        expect(
            isIsoDateInRange('2026-05-31', { from: new Date(2026, 4, 1) }),
        ).toBe(true);
    });
});
