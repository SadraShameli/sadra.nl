import { ListChecks } from 'lucide-react';
import { useMemo } from 'react';

import { Thing, THING_ICON } from '~/components/thingIcons';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { type OverviewAssessment, SHOWN_TRADES } from '~/lib/dashboard';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes, withQuery } from '~/lib/site/routes';
import { dateKey, GRADE_RANK } from '~/lib/trading/analytics';
import { planMoment } from '~/lib/trading/planTime';

import { OverviewPanel } from './OverviewPanel';

const NEWEST_FIRST = [{ desc: true, id: 'when' }];

export function LatestTradesPanel({
    assessments,
    now,
}: {
    readonly assessments: readonly OverviewAssessment[];
    readonly now: Date | null;
}) {
    const { format, t } = useText('profile.overview.trades');
    const checklist = useText('tradeChecklist');
    const columns = useMemo<DataTableColumn<OverviewAssessment>[]>(
        () => [
            {
                accessorFn: ({ grade }) => -(GRADE_RANK[grade] ?? 0),
                cell: ({ row: { original: trade } }) => (
                    <Link
                        className="font-medium underline-offset-4 hover:underline"
                        href={withQuery(routes.tradeChecklist.journal, {
                            date: dateKey(trade.createdAt),
                        })}
                    >
                        {trade.grade}
                    </Link>
                ),
                header: t('grade'),
                id: 'grade',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: ({ outcomeR }) => outcomeR,
                cell: ({ row: { original: trade } }) =>
                    trade.outcome === null
                        ? t('open')
                        : trade.outcomeR === null
                          ? checklist.t(`labels.outcomes.${trade.outcome}`)
                          : format.r(trade.outcomeR, 1),
                header: t('result'),
                id: 'result',
                meta: { align: DataTableAlign.End },
            },
            {
                accessorFn: ({ executionDeviations, followedPlan }) =>
                    followedPlan === null
                        ? undefined
                        : executionDeviations.length,
                cell: ({ row: { original: trade } }) => {
                    const [deviation] = trade.executionDeviations;
                    if (trade.followedPlan === null) return t('notJudged');
                    if (trade.followedPlan) return t('followed');
                    return deviation === undefined
                        ? t('deviated')
                        : checklist.t(`labels.deviations.${deviation}`);
                },
                header: t('plan'),
                id: 'plan',
            },
            {
                accessorFn: ({ createdAt }) => createdAt.getTime(),
                cell: ({ row: { original: trade } }) => {
                    const { day, time } = planMoment(trade.createdAt);
                    return (
                        <span className="text-muted-foreground tabular-nums">
                            {`${format.dayMonth(day)}, ${time}`}
                        </span>
                    );
                },
                header: t('when'),
                id: 'when',
                meta: { align: DataTableAlign.End },
            },
        ],
        [checklist, format, t],
    );
    return (
        <OverviewPanel href={routes.tradeChecklist.journal} title={t('title')}>
            {now !== null && assessments.length === 0 ? (
                <EmptyState
                    action={
                        <Button asChild>
                            <Link href={routes.tradeChecklist.index}>
                                <ListChecks />
                                {t('start')}
                            </Link>
                        </Button>
                    }
                    description={t('emptyHint')}
                    icon={THING_ICON[Thing.Trade]}
                    title={t('emptyTitle')}
                />
            ) : (
                <DataTable
                    columns={columns}
                    data={
                        now === null ? [] : assessments.slice(0, SHOWN_TRADES)
                    }
                    initialSorting={NEWEST_FIRST}
                    isLoading={now === null}
                    kind={DataTableKind.Comparison}
                    rowId={({ id }) => id}
                    skeletonRows={SHOWN_TRADES}
                    tableClassName="md:[&_th]:first:w-28 md:[&_th:nth-child(2)]:w-32"
                />
            )}
        </OverviewPanel>
    );
}
