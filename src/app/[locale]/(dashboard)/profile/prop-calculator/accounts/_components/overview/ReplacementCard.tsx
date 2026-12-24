import { RefreshCw } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type ReplacementCardModel } from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { SampleBadge } from './SampleBadge';

enum ReplacementCardColumn {
    Attempts = 'attempts',
    AttemptsPerFunded = 'attempts-per-funded',
    Plan = 'plan',
    RebuyLag = 'rebuy-lag',
    RebuyLagUsedByDefault = 'rebuy-lag-used-by-default',
    ReplacementsNotMeasured = 'replacements-not-measured',
}

export const ReplacementCard = memo(function ReplacementCard({
    model,
}: {
    readonly model: ReplacementCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    return (
        <OverviewPanel section={OverviewSectionId.Replacement}>
            {!isPending && model.rows.length === 0 ? (
                <EmptyState
                    icon={RefreshCw}
                    size={EmptyStateSize.Compact}
                    title={t('shared.noModeledAccount')}
                />
            ) : (
                <OverviewTable
                    columns={[
                        {
                            accessorFn: (row) => row.plan,
                            cell: ({ row }) => (
                                <FigureText text={row.original.plan} />
                            ),
                            header: t('columns.plan'),
                            id: ReplacementCardColumn.Plan,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.sortValues.attempts,
                            cell: ({ row }) => (
                                <>
                                    <span className="inline-flex items-center gap-1.5">
                                        {row.original.attempts}
                                        <SampleBadge
                                            level={
                                                row.original.attemptsSampleLevel
                                            }
                                        />
                                    </span>
                                </>
                            ),
                            header: t('columns.attempts'),
                            id: ReplacementCardColumn.Attempts,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.attemptsPerFunded,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={toolsT('missingReason.fundedCost')}
                                    text={row.original.attemptsPerFunded}
                                />
                            ),
                            header: t('replacement.attemptsPerFunded'),
                            id: ReplacementCardColumn.AttemptsPerFunded,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.lag,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={toolsT('missingReason.rebuyLag')}
                                    text={row.original.lag}
                                />
                            ),
                            header: t('replacement.lagHeader'),
                            id: ReplacementCardColumn.RebuyLag,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.rebuyLag,
                            cell: ({ row }) => (
                                <FigureText text={row.original.rebuyLag} />
                            ),
                            header: t('replacement.lagDefault'),
                            id: ReplacementCardColumn.RebuyLagUsedByDefault,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.unmeasured,
                            cell: ({ row }) => (
                                <FigureText text={row.original.unmeasured} />
                            ),
                            header: t('replacement.unmeasured'),
                            id: ReplacementCardColumn.ReplacementsNotMeasured,
                            meta: { align: DataTableAlign.End },
                        },
                    ]}
                    data={[...model.rows]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
        </OverviewPanel>
    );
});
