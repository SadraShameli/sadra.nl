import { TrendingUp } from 'lucide-react';
import { memo, useState } from 'react';

import CashFlowBandChartView from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/CashFlowBandChartView';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { figureColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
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

const HIDDEN_AT_FIRST: Readonly<Partial<Record<ProjectionCardColumn, false>>> =
    {
        [ProjectionCardColumn.BreakEvenMonth]: false,
        [ProjectionCardColumn.ChanceOfEverBeingCashPositive]: false,
        [ProjectionCardColumn.MedianPayouts]: false,
        [ProjectionCardColumn.MedianSpend]: false,
    };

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
    return (
        <OverviewPanel
            hasCalculatedFigures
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
                            align: DataTableAlign.End,
                            header: t('columns.accounts'),
                            id: ProjectionCardColumn.Accounts,
                            sortValueOf: (row) => row.sortValues.accounts,
                            textOf: (row) => row.accounts,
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
                            header: t('projection.finalNetP10'),
                            id: ProjectionCardColumn.FinalNetP10,
                            missingReason: toolsT('missingReason.projection'),
                            sortValueOf: (row) => row.sortValues.finalNetP10,
                            textOf: (row) => row.finalNet.p10,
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
                hasColumnsMenu
                initialColumnVisibility={HIDDEN_AT_FIRST}
                initialSorting={[
                    { desc: false, id: ProjectionCardColumn.Plan },
                ]}
                isLoading={model.rows.length === 0}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
            <ProjectionChart rows={model.rows} />
            {model.refused.map((refusal) => (
                <SimulationFailureNotice
                    key={refusal.key}
                    message={`${refusal.plan}: ${refusal.reason}`}
                />
            ))}
        </OverviewPanel>
    );
});

function ProjectionChart({
    rows,
}: {
    readonly rows: readonly ProjectionRow[];
}) {
    const { t } = useText('propOverview');
    const isPending = useIsPagePending();
    const [chosen, setChosen] = useState<null | string>(null);
    const row = rows.find(({ key }) => key === chosen) ?? rows[0];
    if (row === undefined && !isPending) return null;
    return (
        <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PanelSubheading>{t('projection.chartTitle')}</PanelSubheading>
                {row === undefined ? (
                    <ToolbarSelect
                        disabled
                        label={t('columns.plan')}
                        onValueChange={setChosen}
                        options={[]}
                        value=""
                    />
                ) : (
                    <ToolbarSelect
                        className="max-w-full"
                        label={t('columns.plan')}
                        onValueChange={setChosen}
                        options={rows.map(({ key, plan }) => ({
                            label: plan,
                            value: key,
                        }))}
                        value={row.key}
                    />
                )}
            </div>
            {row?.result == null ? (
                <ChartSkeleton />
            ) : (
                <CashFlowBandChartView
                    result={row.result}
                    size={ChartSize.Standard}
                />
            )}
            <p className="min-h-8 text-xs text-muted-foreground md:min-h-4">
                {row?.assumptions ?? <SkeletonText className="w-80" />}
            </p>
            {row !== undefined && row.notHonoured.length > 0 && (
                <p className="text-xs text-muted-foreground">
                    {t('projection.lessExact')}
                </p>
            )}
        </div>
    );
}
