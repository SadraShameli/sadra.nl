import { describe, expect, it } from 'vitest';

import { roundedDown } from '~/lib/roundedDown';

describe('roundedDown', () => {
    it.each([
        [64.67, 64.6],
        [69.96, 69.9],
        [69.99999999999999, 69.9],
        [70, 70],
    ])('writes %d as %d', (value, expected) => {
        expect(roundedDown(value, 1)).toBe(expected);
    });

    it('leaves every score with one decimal as it is', () => {
        for (let tenths = 0; tenths <= 1000; tenths++)
            expect(roundedDown(tenths / 10, 1)).toBe(tenths / 10);
    });
});
