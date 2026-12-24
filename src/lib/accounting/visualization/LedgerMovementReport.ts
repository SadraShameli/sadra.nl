import { z } from 'zod';

import type { LedgerMovement } from '~/lib/accounting/core/LedgerMovement';
import type { MutationDateRange } from '~/lib/accounting/providers/provider';

import { ledgerMovementSchema } from '~/lib/accounting/core/LedgerMovement';

import {
    type AccountingChartPeriod,
    type AccountingDateRange,
    accountingDateRangeSchema,
} from './AccountingPeriod';

const PROVIDER_BATCH_SIZE = 4;

const periodMovementsSchema = z.object({
    movements: z.array(ledgerMovementSchema),
});
const ledgerMovementPeriodSchema = accountingDateRangeSchema.and(
    periodMovementsSchema,
);
export const ledgerMovementReportSchema = z.array(ledgerMovementPeriodSchema);

export type LabelledLedgerMovementReport = readonly (AccountingChartPeriod &
    LedgerMovementReport[number])[];

export type LedgerMovementReport = z.infer<typeof ledgerMovementReportSchema>;

export function labelLedgerMovements(
    periods: readonly AccountingChartPeriod[],
    report: LedgerMovementReport,
): LabelledLedgerMovementReport {
    const labels = new Map(periods.map(({ from, label }) => [from, label]));
    return report.map((entry) => {
        const label = labels.get(entry.from);
        if (label === undefined) {
            throw new RangeError(
                `No chart period starts on ${entry.from} for these ledger movements`,
            );
        }
        return { ...entry, label };
    });
}

export async function readLedgerMovementReport(
    periods: readonly AccountingDateRange[],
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
