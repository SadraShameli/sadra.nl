import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
import { prKindLabel } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/prKindLabel';
import { DisplayDate } from '~/components/DisplayDate';
import {
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { WeightUnit } from '~/lib/lifting/format';
import { type PrKind, type UnitWeight } from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs } from '~/trpc/react';

type PrTableRow = RouterOutputs['lifting']['analytics']['prTimeline'][number];
type RecentPrRow =
    RouterOutputs['lifting']['analytics']['summaryHero']['recentPrs'][number];
type RecordedSet = Pick<
    PrTableRow,
    'kind' | 'reps' | 'valueNumeric' | 'weightKg'
>;

export const PR_DATE_COLUMN = 'achievedAt';

const KINDS_WITH_OWN_VALUE: ReadonlySet<PrKind> = new Set([
    'best_volume_set',
    'estimated_1rm',
]);

export function prTableColumns<Row extends PrTableRow>(
    { format, t }: TextContext<'lifting'>,
    unitWeight: UnitWeight,
): DataTableColumn<Row>[] {
    return [
        {
            ...labelColumn(format, (pr: Row) => prKindLabel(t, pr.kind)),
            header: t('shared.kind'),
            id: 'kind',
            meta: { isRowHeader: true },
        },
        recordColumn({ format, t }, unitWeight),
        dateColumn(t),
    ];
}

export function recentPrTableColumns(
    { format, t }: TextContext<'lifting'>,
    unitWeight: UnitWeight,
): DataTableColumn<RecentPrRow>[] {
    return [
        {
            ...labelColumn(format, (pr: RecentPrRow) => pr.exerciseName),
            cell: ({ row }) => (
                <Link
                    className="font-medium text-foreground hover:underline"
                    href={routes.lifting.exercise(row.original.exerciseSlug)}
                >
                    {row.original.exerciseName}
                </Link>
            ),
            header: t('shared.exercise'),
            id: 'exerciseName',
            meta: { isRowHeader: true },
        },
        {
            ...labelColumn(format, (pr: RecentPrRow) =>
                prKindLabel(t, pr.kind),
            ),
            header: t('shared.kind'),
            id: 'kind',
        },
        recordColumn({ format, t }, unitWeight),
        dateColumn(t),
    ];
}

function dateColumn<Row extends { readonly achievedAt: Date }>(
    t: TextContext<'lifting'>['t'],
): DataTableColumn<Row> {
    return {
        accessorFn: ({ achievedAt }) => new Date(achievedAt).getTime(),
        cell: ({ row }) => <DisplayDate value={row.original.achievedAt} />,
        header: t('shared.date'),
        id: PR_DATE_COLUMN,
        meta: { kind: DataTableColumnKind.Date },
    };
}

function recordColumn<Row extends RecordedSet>(
    { format, t }: TextContext<'lifting'>,
    unitWeight: UnitWeight,
): DataTableColumn<Row> {
    return {
        accessorFn: shownKg,
        cell: ({ row }) => {
            const { kind, reps, valueNumeric, weightKg } = row.original;
            const set = `${WeightUnit.format(format, weightKg, unitWeight)} × ${String(reps)}`;
            return (
                <span className="font-medium">
                    {KINDS_WITH_OWN_VALUE.has(kind)
                        ? `${WeightUnit.format(format, valueNumeric, unitWeight)} (${set})`
                        : set}
                </span>
            );
        },
        header: t('shared.record'),
        id: 'record',
        meta: { kind: DataTableColumnKind.Number },
    };
}

function shownKg({ kind, valueNumeric, weightKg }: RecordedSet): number {
    return KINDS_WITH_OWN_VALUE.has(kind) ? valueNumeric : weightKg;
}
