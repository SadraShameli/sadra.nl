import { ListChecks } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { isMissingFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { CalculationNotes } from './CalculationNotes';
import { type OutcomesCardModel } from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { TooFewResultsNote } from './TooFewResultsNote';

enum RealizedOutcomesCardColumn {
    FundedSurvival = 'funded-survival',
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
            hasCalculatedFigures
            info={t('outcomes.info')}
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
                            header: t('columns.plan'),
                            id: RealizedOutcomesCardColumn.Plan,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.passRate ??
                                row.sortValues.modeledPassRate,
                            cell: ({ row: { original: row } }) => (
                                <OwnAndExpected
                                    count={row.passRateCounts}
                                    expected={row.modeledPassRate}
                                    own={row.passRate}
                                    reason={t('shared.tooFew')}
                                />
                            ),
                            header: t('columns.passRate'),
                            id: RealizedOutcomesCardColumn.PassRate,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.sessionsToFunded ??
                                row.sortValues.modeledSessionsToFunded,
                            cell: ({ row: { original: row } }) => (
                                <OwnAndExpected
                                    expected={row.modeledSessionsToFunded}
                                    own={row.sessionsToFunded}
                                    reason={toolsT(
                                        'missingReason.sessionsToFunded',
                                    )}
                                />
                            ),
                            header: t('outcomes.sessions'),
                            id: RealizedOutcomesCardColumn.SessionsToFunded,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.fundedSurvival ??
                                row.sortValues.modeledFundedSurvival,
                            cell: ({ row: { original: row } }) => (
                                <OwnAndExpected
                                    count={row.fundedSurvivalCounts}
                                    expected={row.modeledFundedSurvival}
                                    own={row.fundedSurvival}
                                    reason={t('shared.tooFew')}
                                />
                            ),
                            header: t('outcomes.fundedSurvival'),
                            id: RealizedOutcomesCardColumn.FundedSurvival,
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
                    initialSorting={[
                        { desc: false, id: RealizedOutcomesCardColumn.Plan },
                    ]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.rows.length > 0 && (
                <TooFewResultsNote note={model.rateNote} />
            )}
            <CalculationNotes lines={model.disclosures} />
        </OverviewPanel>
    );
});

function OwnAndExpected({
    count,
    expected,
    own,
    reason,
}: {
    readonly count?: string;
    readonly expected: string;
    readonly own: string;
    readonly reason: string;
}) {
    const { t } = useText('propOverview');
    const isOwnLeftOut = count !== undefined && isMissingFigure(own);
    return (
        <span className="flex flex-col items-end gap-0.5">
            <span>
                {!isOwnLeftOut && <FigureText reason={reason} text={own} />}
                {count !== undefined && (
                    <span className="text-xs text-muted-foreground">
                        {' '}
                        {count}
                    </span>
                )}
            </span>
            {!isMissingFigure(expected) && (
                <span className="text-xs text-muted-foreground">
                    {t('outcomes.expected')} <FigureText text={expected} />
                </span>
            )}
        </span>
    );
}
