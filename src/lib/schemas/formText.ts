import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

export function formNameSchema(max: number) {
    return requiredTextSchema(max, errorText('validation.enterName'));
}

export function formRequiredTextSchema(max: number) {
    return requiredTextSchema(max, errorText('validation.fillIn'));
}

export function requiredTextSchema(max: number, missing: string) {
    return z
        .string({ error: missing })
        .trim()
        .min(1, { error: missing })
        .max(max, { error: tooLongText(max) });
}

export function tooLongText(max: number): string {
    return errorText('validation.atMostCharacters', { max });
}
