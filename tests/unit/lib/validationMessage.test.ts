import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import {
    unreadableValuesText,
    validationMessage,
} from '~/lib/validationMessage';

const inEnglish = errorTextIn(Locale.English);

function errorFor(schema: z.ZodType, input: unknown): z.ZodError {
    const parsed = schema.safeParse(input);
    if (parsed.success) throw new Error('The input was meant to be refused');
    return parsed.error;
}

function messageFor(schema: z.ZodType, input: unknown): string {
    return validationMessage(errorFor(schema, input), inEnglish);
}

function unreadableTextFor(schema: z.ZodType, input: unknown): null | string {
    const text = unreadableValuesText(errorFor(schema, input));
    return text === null ? null : inEnglish(text);
}

describe('validationMessage', () => {
    it('keeps a message the schema chose', () => {
        const schema = z.object({
            name: z.string().min(1, { error: 'Enter a name' }),
        });
        expect(messageFor(schema, { name: '' })).toBe('Enter a name.');
    });

    it('names the field when the message is a general one', () => {
        const row = z.object({ loudness_threshold: z.number() });
        const schema = z.object({
            maxAmount: z.number().positive(),
            rows: z.array(row),
        });
        const message = messageFor(schema, {
            maxAmount: -1,
            rows: [{ loudness_threshold: 'x' }],
        });
        expect(message).toMatch(/^Max amount: Too small/);
        expect(message).toContain('Loudness threshold: Invalid input');
        expect(message).not.toMatch(/[[\]{}]/);
    });

    it('leaves the English detail out for a Dutch reader', () => {
        const schema = z.object({
            location_name: z.string().min(1),
            size: z.number({ error: 'Kies een maat' }),
        });
        const inDutch = errorTextIn(Locale.Dutch);
        expect(
            validationMessage(
                errorFor(schema, { location_name: '', size: 'x' }),
                inDutch,
                false,
            ),
        ).toBe('Controleer het veld “Location name”. Kies een maat.');
        expect(validationMessage(errorFor(schema, 'x'), inDutch, false)).toBe(
            'Iets in je invoer klopt niet. Controleer de velden.',
        );
    });

    it('says a repeated problem once and stops after three', () => {
        const same = z.array(z.string({ error: 'Pick a sensor' }));
        expect(messageFor(same, [1, 2, 3])).toBe('Pick a sensor.');
        const many = z.object(
            Object.fromEntries(
                ['a', 'b', 'c', 'd'].map((key) => [
                    key,
                    z.string({ error: `Fill in ${key}` }),
                ]),
            ),
        );
        expect(messageFor(many, {})).toBe('Fill in a. Fill in b. Fill in c.');
    });
});

describe('unreadableValuesText', () => {
    it('has nothing to add when the whole record has another shape', () => {
        const schema = z.object({ share: z.number() });
        expect(unreadableTextFor(schema, 'x')).toBeNull();
    });

    it('names a value of another type and keeps a message the schema chose', () => {
        const share = z.number().max(1, { error: 'The share is above 100%' });
        const schema = z.object({ reserveMonths: z.number(), share });
        expect(
            unreadableTextFor(schema, { reserveMonths: 'x', share: 2 }),
        ).toBe(
            'The field “Reserve months” cannot be read; The share is above 100%',
        );
    });

    it('quotes the field name in a Dutch sentence', () => {
        const schema = z.object({ reserveMonths: z.number() });
        const error = errorFor(schema, { reserveMonths: 'x' });
        const text = unreadableValuesText(error);
        expect(errorTextIn(Locale.Dutch)(text ?? '')).toBe(
            'Het veld “Reserve months” kan niet worden gelezen',
        );
    });
});
