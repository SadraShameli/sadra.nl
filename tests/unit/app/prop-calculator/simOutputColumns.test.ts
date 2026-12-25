import { describe, expect, it } from 'vitest';

import { measuredPassDays } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/simOutputColumns';

describe('measuredPassDays', () => {
    it('gives the median days as a number', () => {
        expect(measuredPassDays({ daysToPassP50: 12.5 })).toBe(12.5);
    });

    it.each([0, Infinity, NaN])(
        'gives nothing for %s, which the table shows as missing',
        (daysToPassP50) => {
            expect(measuredPassDays({ daysToPassP50 })).toBeUndefined();
        },
    );
});
