import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
import { prKindLabel } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/prKindLabel';
import { DisplayDate } from '~/components/DisplayDate';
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
type RecentPrRow =
    RouterOutputs['lifting']['analytics']['summaryHero']['recentPrs'][number];

export function prTableColumns<Row extends PrTableRow>(
    { format, t }: TextContext<'lifting'>,
    unitWeight: UnitWeight,
): DataTableColumn<Row>[] {
    return [
        {
            ...labelColumn(format, (pr: Row) => prKindLabel(t, pr.kind)),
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
                    <DisplayDate value={row.original.achievedAt} />
                </span>
            ),
            header: t('shared.date'),
            meta: { align: DataTableAlign.End },
        },
    ];
}

export function recentPrTableColumns(
    text: TextContext<'lifting'>,
    unitWeight: UnitWeight,
): DataTableColumn<RecentPrRow>[] {
    return [
        { accessorKey: 'exerciseName', header: text.t('shared.exercise') },
        ...prTableColumns<RecentPrRow>(text, unitWeight),
    ];
}
