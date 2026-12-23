import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

export function formBoundedNumberSchema({
    isInteger,
    max,
    min,
}: {
    readonly isInteger: boolean;
    readonly max: number;
    readonly min: number;
}) {
    const base = isInteger ? formWholeNumberSchema() : formNumberSchema();
    return base
        .min(min, { error: errorText('validation.atLeast', { min }) })
        .max(max, { error: errorText('validation.atMost', { max }) });
}

export function formChoiceIdSchema() {
    return z
        .number({ error: errorText('validation.pickOne') })
        .int()
        .positive({ error: errorText('validation.pickOne') });
}

export function formNonNegativeWholeNumberSchema() {
    return formWholeNumberSchema().nonnegative({
        error: errorText('validation.atLeast', { min: 0 }),
    });
}

export function formNumberSchema() {
    return z.number({ error: errorText('validation.enterNumber') });
}

export function formPositiveWholeNumberSchema() {
    return formWholeNumberSchema().positive({
        error: errorText('validation.enterPositiveNumber'),
    });
}

export function formWholeNumberSchema() {
    return formNumberSchema().int({
        error: errorText('validation.enterWholeNumber'),
    });
}
