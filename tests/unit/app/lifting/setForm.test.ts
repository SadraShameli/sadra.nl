import { describe, expect, it } from 'vitest';

import { setFormSchema } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/setForm';
import { errorText } from '~/lib/i18n/ErrorText';

const EMPTY = {
    distance: '',
    duration: '',
    reps: '',
    rir: '',
    rpe: '',
    tempo: '',
    weight: '',
};

describe('the fields of a set', () => {
    it.each([
        ['distance', '-4', errorText('validation.atLeast', { min: 0 })],
        ['distance', 'far', errorText('validation.enterNumber')],
        ['weight', '5001', errorText('validation.atMost', { max: 5000 })],
        ['reps', '2.5', errorText('validation.enterWholeNumber')],
        ['rpe', '11', errorText('lifting.rpeRange')],
    ])('says what is wrong with %s %s', (name, typed, message) => {
        const { error } = setFormSchema.safeParse({ ...EMPTY, [name]: typed });
        expect(error?.issues.map((issue) => issue.message)).toEqual([message]);
    });

    it('accepts fields that are left empty', () => {
        expect(setFormSchema.safeParse(EMPTY).success).toBe(true);
    });
});
