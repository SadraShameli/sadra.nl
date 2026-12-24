import { type DataTableColumn } from '~/components/ui/data-table';
import { type SimOutputs } from '~/lib/prop-calculator';

import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

export function measuredPassDays({
    daysToPassP50,
}: Pick<SimOutputs, 'daysToPassP50'>): number | undefined {
    return Number.isFinite(daysToPassP50) && daysToPassP50 > 0
        ? daysToPassP50
        : undefined;
}

export function passDaysColumn<Row extends { out: SimOutputs }>(
    { format, t }: ToolsText,
    header = t('column.days'),
): DataTableColumn<Row> {
    return {
        accessorFn: (r) => measuredPassDays(r.out),
        cell: ({ row }) => (
            <ValueOrMissing
                reason={t('missingReason.noPassDays')}
                value={format.days(row.original.out.daysToPassP50)}
            />
        ),
        header,
        id: 'days',
    };
}

export function roiColumn<Row extends { out: SimOutputs }>({
    format,
    t,
}: ToolsText): DataTableColumn<Row> {
    return {
        accessorFn: (r) => r.out.roiOnCost.value ?? undefined,
        cell: ({ row }) => (
            <ValueOrMissing
                reason={t('missingReason.noCostRoi')}
                value={format.optionalPercent(row.original.out.roiOnCost.value)}
            />
        ),
        header: t('column.roi'),
        id: 'roi',
        sortUndefined: 'last',
    };
}
