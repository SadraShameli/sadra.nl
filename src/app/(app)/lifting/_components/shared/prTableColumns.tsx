import { prKindLabel } from '~/app/(app)/lifting/_components/shared/prKindLabel';
import { DisplayDate } from '~/components/DisplayDate';
import { Badge } from '~/components/ui/badge';
import {
    DataTableAlign,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { WeightUnit } from '~/lib/lifting/format';
import { type UnitWeight } from '~/lib/lifting/types';
import { type RouterOutputs } from '~/trpc/react';

type PrTableRow = RouterOutputs['lifting']['analytics']['prTimeline'][number];
type RecentPrRow =
    RouterOutputs['lifting']['analytics']['summaryHero']['recentPrs'][number];

export function prTableColumns<Row extends PrTableRow>(
    unitWeight: UnitWeight,
): DataTableColumn<Row>[] {
    return [
        {
            accessorKey: 'kind',
            cell: ({ row }) => <Badge>{prKindLabel(row.original.kind)}</Badge>,
            header: 'Kind',
        },
        {
            cell: ({ row }) => (
                <span className="font-semibold tabular-nums">
                    {WeightUnit.format(row.original.weightKg, unitWeight)} ×{' '}
                    {row.original.reps}
                </span>
            ),
            header: 'Lift',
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
            header: 'Date',
            meta: { align: DataTableAlign.End },
        },
    ];
}

export function recentPrTableColumns(
    unitWeight: UnitWeight,
): DataTableColumn<RecentPrRow>[] {
    return [
        { accessorKey: 'exerciseName', header: 'Exercise' },
        ...prTableColumns<RecentPrRow>(unitWeight),
    ];
}
