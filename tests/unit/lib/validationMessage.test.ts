import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { validationMessage } from '~/lib/validationMessage';

function messageFor(schema: z.ZodType, input: unknown): string {
    const parsed = schema.safeParse(input);
    if (parsed.success) throw new Error('The input was meant to be refused');
    return validationMessage(parsed.error);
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
