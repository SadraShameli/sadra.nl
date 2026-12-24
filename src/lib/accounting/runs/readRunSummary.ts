import { z } from 'zod';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';

import { type RunSummary } from './types';

const runSummarySchema = z.object({
    bookingsCount: z.number(),
    errorText: z.string().optional(),
    missingBankCurrencies: z.array(currencyCodeSchema),
    skippedCurrency: z.number(),
    skippedNoBank: z.number(),
    totalEur: z.number(),
    unknownsCount: z.number(),
}) satisfies z.ZodType<RunSummary>;

export function readRunSummary(stored: unknown): null | RunSummary {
    return runSummarySchema.safeParse(stored).data ?? null;
}
