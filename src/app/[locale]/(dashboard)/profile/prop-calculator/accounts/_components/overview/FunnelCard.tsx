import { Filter } from 'lucide-react';
import { memo } from 'react';

import { figureColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import { type FunnelCardModel } from './overviewModel';
import { infoLinesOf, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum FunnelByFirmColumn {
    Fees = 'fees',
    Firm = 'firm',
    FirstPayout = 'first-payout',
    Funded = 'funded',
    MovedLive = 'moved-live',
    Net = 'net',
    NetPayouts = 'net-payouts',
    Passed = 'passed',
    PayoutRate = 'payout-rate',
    Purchased = 'purchased',
    StructuralBusts = 'structural-busts',
    UnknownBusts = 'unknown-busts',
    WithinPlanBusts = 'within-plan-busts',
}

enum FunnelByStageColumn {
    Fees = 'fees',
    Firm = 'firm',
    Net = 'net',
    NetPayouts = 'net-payouts',
    Stage = 'stage',
}

const PENDING_STAGES = 5;

export const FunnelCard = memo(function FunnelCard({
    model,
}: {
    readonly model: FunnelCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    return (
        <OverviewPanel
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Funnel}
        >
            {!isPending && model.rows.length === 0 ? (
                <EmptyState
                    icon={Filter}
                    size={EmptyStateSize.Compact}
                    title={t('shared.noModeledAccount')}
                />
            ) : (
                <OverviewTable
                    columns={figureColumns(
                        [
                            {
                                header: t('columns.firm'),
                                id: FunnelByFirmColumn.Firm,
                                isRowHeader: true,
                                sortValueOf: (row) => row.firm,
                                textOf: (row) => row.firm,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.stage.purchased'),
                                id: FunnelByFirmColumn.Purchased,
                                sortValueOf: (row) => row.sortValues.purchased,
                                textOf: (row) => row.purchased,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.stage.passed'),
                                id: FunnelByFirmColumn.Passed,
                                sortValueOf: (row) => row.sortValues.passed,
                                textOf: (row) => row.passed,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.stage.funded'),
                                id: FunnelByFirmColumn.Funded,
                                sortValueOf: (row) => row.sortValues.funded,
                                textOf: (row) => row.funded,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.stage.firstPayout'),
                                id: FunnelByFirmColumn.FirstPayout,
                                sortValueOf: (row) =>
                                    row.sortValues.firstPayout,
                                textOf: (row) => row.firstPayout,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.stage.movedLive'),
                                id: FunnelByFirmColumn.MovedLive,
                                sortValueOf: (row) => row.sortValues.movedLive,
                                textOf: (row) => row.movedLive,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.structuralBusts'),
                                id: FunnelByFirmColumn.StructuralBusts,
                                missingReason: toolsT(
                                    'missingReason.bustSplit',
                                ),
                                sortValueOf: (row) =>
                                    row.sortValues.structuralBusts,
                                textOf: (row) => row.structuralBusts,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.withinPlanBusts'),
                                id: FunnelByFirmColumn.WithinPlanBusts,
                                missingReason: toolsT(
                                    'missingReason.bustSplit',
                                ),
                                sortValueOf: (row) =>
                                    row.sortValues.withinPlanBusts,
                                textOf: (row) => row.withinPlanBusts,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.unknownBusts'),
                                id: FunnelByFirmColumn.UnknownBusts,
                                missingReason: toolsT(
                                    'missingReason.bustSplit',
                                ),
                                sortValueOf: (row) =>
                                    row.sortValues.unknownBusts,
                                textOf: (row) => row.unknownBusts,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.payoutRate'),
                                id: FunnelByFirmColumn.PayoutRate,
                                missingReason: toolsT(
                                    'missingReason.fundedDecided',
                                ),
                                sortValueOf: (row) => row.sortValues.payoutRate,
                                textOf: (row) => row.payoutRate,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.fees'),
                                id: FunnelByFirmColumn.Fees,
                                sortValueOf: (row) => row.sortValues.fees,
                                textOf: (row) => row.fees,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('funnel.netPayouts'),
                                id: FunnelByFirmColumn.NetPayouts,
                                sortValueOf: (row) => row.sortValues.netPayouts,
                                textOf: (row) => row.netPayouts,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.net'),
                                id: FunnelByFirmColumn.Net,
                                sortValueOf: (row) => row.sortValues.net,
                                textOf: (row) => row.net,
                            },
                        ],
                        model.rows,
                        { isLoading: isPending },
                    )}
                    data={[...model.rows]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {(isPending || model.stageDollars.length > 0) && (
                <div className="flex flex-col gap-2">
                    <PanelSubheading>
                        {t('funnel.dollarsTitle')}
                    </PanelSubheading>
                    <OverviewTable
                        columns={figureColumns(
                            [
                                {
                                    header: t('columns.firm'),
                                    id: FunnelByStageColumn.Firm,
                                    isRowHeader: true,
                                    textOf: (row) => row.firm,
                                },
                                {
                                    header: t('columns.stage'),
                                    id: FunnelByStageColumn.Stage,
                                    textOf: (row) => row.stage,
                                },
                                {
                                    align: DataTableAlign.End,
                                    header: t('columns.fees'),
                                    id: FunnelByStageColumn.Fees,
                                    textOf: (row) => row.fees,
                                },
                                {
                                    align: DataTableAlign.End,
                                    header: t('funnel.netPayouts'),
                                    id: FunnelByStageColumn.NetPayouts,
                                    textOf: (row) => row.netPayouts,
                                },
                                {
                                    align: DataTableAlign.End,
                                    header: t('columns.net'),
                                    id: FunnelByStageColumn.Net,
                                    textOf: (row) => row.net,
                                },
                            ],
                            model.stageDollars,
                            { isLoading: isPending },
                        )}
                        data={[...model.stageDollars]}
                        kind={DataTableKind.Sequence}
                        rowId={(row) => row.key}
                        skeletonRows={PENDING_STAGES}
                    />
                </div>
            )}
            {model.unresolvedNote !== null && (
                <p className="text-xs text-muted-foreground">
                    {model.unresolvedNote}
                </p>
            )}
            <p className="text-xs text-muted-foreground">
                {isPending ? (
                    <SkeletonText className="w-80" />
                ) : (
                    model.biggestWeakness
                )}
            </p>
            {model.weaknesses.length > 0 && (
                <ul
                    aria-label={t('funnel.weaknessLabel')}
                    className="flex flex-col gap-1 text-sm"
                >
                    {model.weaknesses.map((weakness) => (
                        <li key={weakness.key}>
                            {t('funnel.weakness.line', {
                                gap: weakness.text,
                                plan: weakness.plan,
                            })}
                        </li>
                    ))}
                </ul>
            )}
            {model.untestedWeaknesses.length > 0 && (
                <ul
                    aria-label={t('funnel.untestedLabel')}
                    className="flex flex-col gap-1 text-sm"
                >
                    {model.untestedWeaknesses.map((weakness) => (
                        <li key={weakness.key}>
                            {weakness.plan}: {weakness.text}
                        </li>
                    ))}
                </ul>
            )}
            {model.diagnosticIssues.length > 0 && (
                <ul
                    aria-label={t('funnel.issuesLabel')}
                    className="flex flex-col gap-1 text-sm"
                >
                    {model.diagnosticIssues.map((issue) => (
                        <li key={issue.key}>
                            {issue.plan}: {issue.text}
                        </li>
                    ))}
                </ul>
            )}
        </OverviewPanel>
    );
});
