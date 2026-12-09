import { z } from 'zod';

import type { LedgerMovement } from '~/lib/accounting/core/LedgerMovement';
import type { MutationDateRange } from '~/lib/accounting/providers/provider';

import { ledgerMovementSchema } from '~/lib/accounting/core/LedgerMovement';

import {
    type AccountingChartPeriod,
    accountingDateRangeSchema,
} from './AccountingPeriod';

const PROVIDER_BATCH_SIZE = 4;

const periodMovementsSchema = z.object({
    label: z.string(),
    movements: z.array(ledgerMovementSchema),
});
const ledgerMovementPeriodSchema = accountingDateRangeSchema.and(
    periodMovementsSchema,
);
export const ledgerMovementReportSchema = z.array(ledgerMovementPeriodSchema);

export type LedgerMovementReport = z.infer<typeof ledgerMovementReportSchema>;

export async function readLedgerMovementReport(
    periods: readonly AccountingChartPeriod[],
    read: (
        range: Required<MutationDateRange>,
        signal?: AbortSignal,
    ) => Promise<LedgerMovement[]>,
    signal?: AbortSignal,
): Promise<LedgerMovementReport> {
    const report: LedgerMovementReport = [];
    for (
        let offset = 0;
        offset < periods.length;
        offset += PROVIDER_BATCH_SIZE
    ) {
        signal?.throwIfAborted();
        const batch = periods.slice(offset, offset + PROVIDER_BATCH_SIZE);
        const outcomes = await Promise.allSettled(
            batch.map(async (period) => ({
                ...period,
                movements: await read(
                    {
                        dateFrom: period.from,
                        dateTo: period.to,
                    },
                    signal,
                ),
            })),
        );
        for (const outcome of outcomes) {
            if (outcome.status === 'rejected') throw outcome.reason;
            report.push(outcome.value);
        }
    }
    return report;
}
