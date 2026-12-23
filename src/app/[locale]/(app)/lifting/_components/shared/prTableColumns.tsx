import { labelColumn } from '~/app/[locale]/(app)/lifting/_components/shared/labelColumn';
import { prKindLabel } from '~/app/[locale]/(app)/lifting/_components/shared/prKindLabel';
import { Badge } from '~/components/ui/badge';
import {
    DataTableAlign,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { type TextContext } from '~/lib/i18n/Translator';
import { WeightUnit } from '~/lib/lifting/format';
import { type UnitWeight } from '~/lib/lifting/types';
import { type RouterOutputs } from '~/trpc/react';

type PrTableRow = RouterOutputs['lifting']['analytics']['prTimeline'][number];

export function prTableColumns(
    { format, t }: TextContext<'lifting'>,
    unitWeight: UnitWeight,
): DataTableColumn<PrTableRow>[] {
    return [
        {
            ...labelColumn(format, (pr: PrTableRow) => prKindLabel(t, pr.kind)),
            cell: ({ row }) => (
                <Badge>{prKindLabel(t, row.original.kind)}</Badge>
            ),
            header: t('shared.kind'),
            id: 'kind',
        },
        {
            cell: ({ row }) => (
                <span className="font-semibold tabular-nums">
                    {WeightUnit.format(
                        format,
                        row.original.weightKg,
                        unitWeight,
                    )}{' '}
                    × {row.original.reps}
                </span>
            ),
            header: t('shared.lift'),
            id: 'lift',
            meta: { align: DataTableAlign.End, isRowHeader: true },
        },
        {
            accessorKey: 'achievedAt',
            cell: ({ row }) => (
                <span className="text-muted-foreground tabular-nums">
                    {format.date(row.original.achievedAt)}
                </span>
            ),
            header: t('shared.date'),
            meta: { align: DataTableAlign.End },
        },
    ];
}
