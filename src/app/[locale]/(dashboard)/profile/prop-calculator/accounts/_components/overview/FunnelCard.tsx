import { Filter } from 'lucide-react';
import { memo, useState } from 'react';

import { figureColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { SegmentedSwitch } from '~/components/dashboard';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import { CalculationNotes } from './CalculationNotes';
import { FUNNEL_COHORT_STAGES, type FunnelCardModel } from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum FunnelByFirmColumn {
    Firm = 'firm',
    FirstPayout = 'first-payout',
    Funded = 'funded',
    MovedLive = 'moved-live',
    Passed = 'passed',
    PayoutRate = 'payout-rate',
    Purchased = 'purchased',
    StructuralBusts = 'structural-busts',
    UnknownBusts = 'unknown-busts',
    WithinPlanBusts = 'within-plan-busts',
}

enum StageFigure {
    Fees = 'fees',
    Net = 'net',
    NetPayouts = 'netPayouts',
}

export const FunnelCard = memo(function FunnelCard({
    model,
}: {
    readonly model: FunnelCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const hasCopies = model.rows.some((row) =>
        [row.purchased, row.passed, row.funded, row.firstPayout].some((count) =>
            count.includes('('),
        ),
    );
    return (
        <OverviewPanel
            info={t('funnel.info')}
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
                        ],
                        model.rows,
                        { isLoading: isPending },
                    )}
                    data={[...model.rows]}
                    initialSorting={[
                        { desc: true, id: FunnelByFirmColumn.Purchased },
                    ]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {hasCopies && (
                <p className="text-xs text-muted-foreground">
                    {t('funnel.copies')}
                </p>
            )}
            {(isPending || model.stageDollars.length > 0) && (
                <StageDollars rows={model.stageDollars} />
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
            <CalculationNotes lines={model.disclosures} />
        </OverviewPanel>
    );
});

function StageDollars({
    rows,
}: {
    readonly rows: FunnelCardModel['stageDollars'];
}) {
    const { t } = useText('propOverview');
    const [figure, setFigure] = useState(StageFigure.Net);
    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PanelSubheading>{t('funnel.dollarsTitle')}</PanelSubheading>
                <SegmentedSwitch
                    label={t('funnel.dollarsTitle')}
                    onValueChange={setFigure}
                    options={[
                        { label: t('columns.net'), value: StageFigure.Net },
                        { label: t('columns.spend'), value: StageFigure.Fees },
                        {
                            label: t('columns.payouts'),
                            value: StageFigure.NetPayouts,
                        },
                    ]}
                    value={figure}
                />
            </div>
            <OverviewTable
                columns={[
                    {
                        accessorFn: (row) => row.firm,
                        header: t('columns.firm'),
                        id: FunnelByFirmColumn.Firm,
                        meta: { isRowHeader: true },
                    },
                    ...FUNNEL_COHORT_STAGES.map(
                        (
                            stage,
                        ): DataTableColumn<
                            FunnelCardModel['stageDollars'][number]
                        > => ({
                            accessorFn: (row) =>
                                row.stages[stage]?.sortValues[figure],
                            cell: ({ row }) => {
                                const dollars = row.original.stages[stage];
                                return dollars === null ? (
                                    <MissingValue
                                        reason={t('funnel.notReached')}
                                    />
                                ) : (
                                    dollars[figure]
                                );
                            },
                            header: t(`funnel.stage.${stage}`),
                            id: stage,
                            meta: { align: DataTableAlign.End },
                        }),
                    ),
                ]}
                data={[...rows]}
                initialSorting={[
                    { desc: true, id: FunnelByFirmColumn.Purchased },
                ]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
        </>
    );
}
