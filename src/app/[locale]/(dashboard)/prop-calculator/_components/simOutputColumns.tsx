import { type DataTableColumn } from '~/components/ui/data-table';
import { type SimOutputs } from '~/lib/prop-calculator';

import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

export function passDaysColumn<Row extends { out: SimOutputs }>(
    { format, t }: ToolsText,
    header = t('column.days'),
): DataTableColumn<Row> {
    return {
        accessorFn: (r) => r.out.daysToPassP50,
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
