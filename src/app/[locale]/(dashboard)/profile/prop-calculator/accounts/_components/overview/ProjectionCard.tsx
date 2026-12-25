import { TrendingUp } from 'lucide-react';
import { memo } from 'react';

import CashFlowBandChartView, {
    cashFlowScaleOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/CashFlowBandChartView';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { figureColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { isPendingFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { type ValueScale } from '~/components/ui/chart/value-scale';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import { ModelFailureNote, ModelStatusPanel } from './ModelStatusPanel';
import {
    ExpectedNetStatus,
    type ProjectionCardModel,
    type ProjectionRow,
} from './overviewModel';
import { InfoLines, InfoStack, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum ProjectionCardColumn {
    Accounts = 'accounts',
    BreakEvenMonth = 'break-even-month',
    ChanceOfEverBeingCashPositive = 'chance-of-ever-being-cash-positive',
    ChanceTheFinalNetIsNegative = 'chance-the-final-net-is-negative',
    FinalNetMedian = 'final-net-median',
    FinalNetP10 = 'final-net-p10',
    FinalNetP90 = 'final-net-p90',
    MedianPayouts = 'median-payouts',
    MedianSpend = 'median-spend',
    Plan = 'plan',
}

export const ProjectionCard = memo(function ProjectionCard({
    model,
}: {
    readonly model: ProjectionCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (
        !isPending &&
        model.rows.length === 0 &&
        model.status !== ExpectedNetStatus.Pending
    ) {
        return (
            <ModelStatusPanel
                emptyTitle={t('projection.emptyTitle')}
                icon={TrendingUp}
                section={OverviewSectionId.FreshStartProjection}
                status={model.status}
                statusNote={model.statusNote}
            />
        );
    }
    const scale = cashFlowScaleOf(
        model.rows.flatMap(({ result }) => (result === null ? [] : [result])),
    );
    return (
        <OverviewPanel
            info={
                <InfoStack>
                    {model.rows.map((row) => (
                        <p key={row.key}>
                            {row.plan}: {row.labels.startBasis};{' '}
                            {row.labels.trials}; {row.labels.horizon};{' '}
                            {row.labels.retainedCushion};{' '}
                            {row.labels.payoutPolicy};{' '}
                            {row.labels.lifetimeCapBasis};{' '}
                            {row.labels.tradesPerDay}. {row.labels.creditBasis}
                        </p>
                    ))}
                    <InfoLines lines={model.disclosures} />
                </InfoStack>
            }
            isComputing={
                !isPending && model.status === ExpectedNetStatus.Pending
            }
            section={OverviewSectionId.FreshStartProjection}
        >
            <ModelFailureNote
                status={model.status}
                statusNote={model.statusNote}
            />
            <OverviewTable
                columns={figureColumns(
                    [
                        {
                            header: t('columns.plan'),
                            id: ProjectionCardColumn.Plan,
                            isRowHeader: true,
                            sortValueOf: (row) => row.plan,
                            textOf: (row) => row.plan,
                        },
                        {
                            header: t('columns.accounts'),
                            id: ProjectionCardColumn.Accounts,
                            sortValueOf: (row) => row.sortValues.accounts,
                            textOf: (row) => row.accounts,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('projection.finalNetP10'),
                            id: ProjectionCardColumn.FinalNetP10,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) => row.sortValues.finalNetP10,
                            textOf: (row) => row.finalNet.p10,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('projection.finalNetMedian'),
                            id: ProjectionCardColumn.FinalNetMedian,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) => row.sortValues.finalNetP50,
                            textOf: (row) => row.finalNet.p50,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('projection.finalNetP90'),
                            id: ProjectionCardColumn.FinalNetP90,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) => row.sortValues.finalNetP90,
                            textOf: (row) => row.finalNet.p90,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('projection.medianSpend'),
                            id: ProjectionCardColumn.MedianSpend,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) =>
                                row.sortValues.finalSpendMedian,
                            textOf: (row) => row.finalSpendMedian,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('projection.medianPayouts'),
                            id: ProjectionCardColumn.MedianPayouts,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) =>
                                row.sortValues.finalPayoutMedian,
                            textOf: (row) => row.finalPayoutMedian,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('projection.finalNegative'),
                            id: ProjectionCardColumn.ChanceTheFinalNetIsNegative,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) =>
                                row.sortValues.probabilityFinalNetNegative,
                            textOf: (row) => row.probabilityFinalNetNegative,
                        },
                        {
                            align: DataTableAlign.End,
                            header: t('projection.everPositive'),
                            id: ProjectionCardColumn.ChanceOfEverBeingCashPositive,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) =>
                                row.sortValues.probabilityEverPositive,
                            textOf: (row) => row.probabilityEverPositive,
                        },
                        {
                            header: t('projection.breakEvenHeader'),
                            id: ProjectionCardColumn.BreakEvenMonth,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) => row.sortValues.breakEvenMonth,
                            textOf: (row) => row.breakEvenMonth,
                        },
                    ],
                    model.rows,
                    { isLoading: model.rows.length === 0 },
                )}
                data={[...model.rows]}
                isLoading={model.rows.length === 0}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
            <div className="grid gap-6 lg:grid-cols-2">
                {model.rows.length === 0 && <PendingProjectionDetail />}
                {model.rows.map((row) => (
                    <ProjectionDetail key={row.key} row={row} scale={scale} />
                ))}
            </div>
            {model.refused.map((refusal) => (
                <SimulationFailureNotice
                    key={refusal.key}
                    message={`${refusal.plan}: ${refusal.reason}`}
                />
            ))}
        </OverviewPanel>
    );
});

function PendingAssumptions() {
    return (
        <p className="text-xs">
            <SkeletonText className="w-full" />{' '}
            <SkeletonText className="w-full md:hidden" />{' '}
            <SkeletonText className="w-40 md:hidden" />
        </p>
    );
}

function PendingProjectionDetail() {
    const { t } = useText('propOverview');
    return (
        <div className="flex min-w-0 flex-col gap-2">
            <PanelSubheading>
                <PendingSentence
                    className="w-40"
                    write={(plan) => t('projection.chartTitle', { plan })}
                />
            </PanelSubheading>
            <PendingAssumptions />
            <ChartSkeleton />
        </div>
    );
}

function ProjectionDetail({
    row,
    scale,
}: {
    readonly row: ProjectionRow;
    readonly scale: ValueScale;
}) {
    const { t } = useText('propOverview');
    return (
        <div className="flex min-w-0 flex-col gap-2">
            {row.result === null && isPendingFigure(row.finalNet.p50) && (
                <>
                    <PanelSubheading>
                        {t('projection.chartTitle', { plan: row.plan })}
                    </PanelSubheading>
                    <PendingAssumptions />
                    <ChartSkeleton />
                </>
            )}
            {row.result !== null && (
                <>
                    <PanelSubheading>
                        {t('projection.chartTitle', { plan: row.plan })}
                    </PanelSubheading>
                    {row.assumptions !== null && (
                        <p className="text-xs text-muted-foreground">
                            {row.assumptions}
                        </p>
                    )}
                    <CashFlowBandChartView
                        result={row.result}
                        scale={scale}
                        size={ChartSize.Standard}
                    />
                </>
            )}
            {row.notHonoured.length > 0 && (
                <ul
                    aria-label={t('projection.notHonoured', { plan: row.plan })}
                    className="flex list-disc flex-col gap-1 pl-5 text-xs"
                >
                    {row.notHonoured.map((text) => (
                        <li key={text}>{text}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}
