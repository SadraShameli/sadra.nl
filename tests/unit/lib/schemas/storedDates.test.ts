import { describe, expect, it } from 'vitest';

import {
    enrollProgramInputSchema,
    goalInputSchema,
} from '~/lib/lifting/schemas';
import { prepDeletionSchema, savePrepInputSchema } from '~/lib/schemas/trading';

const DATE_FIELDS = [
    ['program start date', enrollProgramInputSchema.shape.startDate],
    ['goal target date', goalInputSchema.shape.targetDate],
    ['preparation date', savePrepInputSchema.shape.date],
    ['deleted preparation date', prepDeletionSchema.shape.date],
] as const;

describe.each(DATE_FIELDS)('%s', (_name, schema) => {
    it.each(['2026-99-99', '2026-02-30', '24-12-2026'])(
        'refuses %s, which is no calendar date',
        (date) => {
            expect(schema.safeParse(date).success).toBe(false);
        },
    );

    it('accepts a calendar date', () => {
        expect(schema.safeParse('2028-02-29').success).toBe(true);
    });
});
