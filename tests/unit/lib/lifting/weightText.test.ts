import { describe, expect, it } from 'vitest';

import {
    readWeight,
    weightTextSchema,
    writeWeight,
} from '~/lib/lifting/weightText';

describe('a weight that is typed', () => {
    it('is stored in kilos and shown in the unit of the user', () => {
        expect(writeWeight(80.5, 'kg')).toBe('80.5');
        expect(writeWeight(100, 'lb')).toBe('220.46');
        expect(readWeight('220', 'lb')).toBeCloseTo(99.79, 2);
        expect(readWeight(' ', 'kg')).toBeNull();
        expect(writeWeight(null, 'kg')).toBe('');
    });

    it('keeps the stored kilos when a rounded weight in pounds is not changed', () => {
        expect(readWeight('220.46', 'lb', 100)).toBe(100);
    });

    it.each([
        ['', true],
        ['82.55', true],
        ['0', false],
        ['-5', false],
        ['?abc', false],
        ['501', false],
    ])('accepts %s: %s', (text, isAccepted) => {
        expect(weightTextSchema(500, 'kg').safeParse(text).success).toBe(
            isAccepted,
        );
    });
});
