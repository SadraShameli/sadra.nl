import { ListChecks } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type OutcomesCardModel } from './overviewModel';
import { infoLinesOf, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum RealizedOutcomesCardColumn {
    FundedSurvival = 'funded-survival',
    ModeledFundedSurvival = 'modeled-funded-survival',
    ModeledPassRate = 'modeled-pass-rate',
    ModeledSessionsToFunded = 'modeled-sessions-to-funded',
    PassRate = 'pass-rate',
    Plan = 'plan',
    SessionsToFunded = 'sessions-to-funded',
    StillOpen = 'still-open',
}

export const RealizedOutcomesCard = memo(function RealizedOutcomesCard({
    model,
}: {
    readonly model: OutcomesCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    return (
        <OverviewPanel
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Outcomes}
        >
            {!isPending && model.rows.length === 0 ? (
                <EmptyState
                    icon={ListChecks}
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
                            id: RealizedOutcomesCardColumn.Plan,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.sortValues.passRate,
                            cell: ({ row }) => (
                                <>
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.attemptCost',
                                        )}
                                        text={row.original.passRate}
                                    />
                                    <span className="block text-xs text-muted-foreground">
                                        {row.original.passRateCounts}
                                    </span>
                                </>
                            ),
                            header: t('columns.passRate'),
                            id: RealizedOutcomesCardColumn.PassRate,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.modeledPassRate,
                            cell: ({ row }) => (
                                <FigureText
                                    className="text-muted-foreground"
                                    reason={toolsT('missingReason.engine')}
                                    text={row.original.modeledPassRate}
                                />
                            ),
                            header: t('columns.modeledPassRate'),
                            id: RealizedOutcomesCardColumn.ModeledPassRate,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.sessionsToFunded,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={toolsT(
                                        'missingReason.sessionsToFunded',
                                    )}
                                    text={row.original.sessionsToFunded}
                                />
                            ),
                            header: t('outcomes.sessions'),
                            id: RealizedOutcomesCardColumn.SessionsToFunded,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.modeledSessionsToFunded,
                            cell: ({ row }) => (
                                <FigureText
                                    className="text-muted-foreground"
                                    reason={toolsT('missingReason.engine')}
                                    text={row.original.modeledSessionsToFunded}
                                />
                            ),
                            header: t('outcomes.modeledSessions'),
                            id: RealizedOutcomesCardColumn.ModeledSessionsToFunded,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.fundedSurvival,
                            cell: ({ row }) => (
                                <>
                                    <FigureText
                                        reason={toolsT(
                                            'missingReason.fundedSurvival',
                                        )}
                                        text={row.original.fundedSurvival}
                                    />
                                    <span className="block text-xs text-muted-foreground">
                                        {row.original.fundedSurvivalCounts}
                                    </span>
                                </>
                            ),
                            header: t('outcomes.fundedSurvival'),
                            id: RealizedOutcomesCardColumn.FundedSurvival,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.modeledFundedSurvival,
                            cell: ({ row }) => (
                                <FigureText
                                    className="text-muted-foreground"
                                    reason={toolsT('missingReason.engine')}
                                    text={row.original.modeledFundedSurvival}
                                />
                            ),
                            header: t('outcomes.modeledSurvival'),
                            id: RealizedOutcomesCardColumn.ModeledFundedSurvival,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.openFunded,
                            cell: ({ row }) => (
                                <FigureText text={row.original.openFunded} />
                            ),
                            header: t('outcomes.open'),
                            id: RealizedOutcomesCardColumn.StillOpen,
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
