import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { config, z } from 'zod';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { plainIssueText } from '~/lib/plainIssueText';

const COMPUTER_WORDS =
    /expected|string|verwacht|>=|<=|invalid|ongeldig|too (?:small|big)/iu;

const CASES: readonly [z.ZodType, unknown, string, string][] = [
    [z.string().min(1), '', 'Fill in this field', 'Vul dit veld in'],
    [z.string(), undefined, 'Fill in this field', 'Vul dit veld in'],
    [
        z.string().max(256),
        'x'.repeat(257),
        'Use at most 256 characters',
        'Gebruik hoogstens 256 tekens',
    ],
    [
        z.email(),
        'x',
        'Enter a valid email address',
        'Vul een geldig e-mailadres in',
    ],
    [z.number(), NaN, 'Enter a number', 'Vul een getal in'],
    [z.number().int(), 1.5, 'Enter a whole number', 'Vul een heel getal in'],
    [
        z.number().positive(),
        0,
        'Enter a number above 0',
        'Vul een getal boven 0 in',
    ],
    [z.number().min(3), 2, 'Enter 3 or more', 'Vul 3 of meer in'],
    [
        z.number().max(2_147_483_647),
        3_000_000_000,
        'Enter a smaller number',
        'Vul een kleiner getal in',
    ],
    [
        z.number().multipleOf(0.01),
        1.234,
        'Enter a number with at most 2 decimals',
        'Vul een getal met maximaal 2 decimalen in',
    ],
    [z.enum(['a', 'b']), 'c', 'Pick one', 'Kies er een'],
    [
        z.iso.date(),
        'x',
        'Enter a date like 24 Dec 2026',
        'Vul een datum in, bijvoorbeeld 24 dec 2026',
    ],
    [z.array(z.string()).min(1), [], 'Pick at least 1', 'Kies er minstens 1'],
    [z.boolean(), 'x', 'Check this value', 'Controleer deze waarde'],
];

describe('plainIssueText', () => {
    const previous = config().localeError;

    beforeEach(() => {
        config({ localeError: plainIssueText });
    });

    afterEach(() => {
        config({ localeError: previous });
    });

    it.each(CASES)('case %#', (schema, input, english, dutch) => {
        const message = schema.safeParse(input).error?.issues[0]?.message ?? '';
        expect(errorTextIn(Locale.English)(message)).toBe(english);
        expect(errorTextIn(Locale.Dutch)(message)).toBe(dutch);
        expect(english).not.toMatch(COMPUTER_WORDS);
        expect(dutch).not.toMatch(COMPUTER_WORDS);
    });

    it('reports every wrong field of a form at once', () => {
        const { error } = z
            .object({
                email: z.email(),
                name: z.string().min(1),
                size: z.number().positive(),
            })
            .safeParse({ email: '', name: '', size: NaN });
        expect(error?.issues.map(({ path }) => path[0])).toEqual([
            'email',
            'name',
            'size',
        ]);
    });
});
