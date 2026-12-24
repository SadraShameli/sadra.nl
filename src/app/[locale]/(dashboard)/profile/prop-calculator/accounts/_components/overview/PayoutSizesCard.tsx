'use client';

import { HandCoins } from 'lucide-react';
import { memo } from 'react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import {
    CHART_BAR_PROPS,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { type HistogramBin } from '~/lib/prop-calculator/stats';

import { type PayoutSizesCardModel } from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

export const PayoutSizesCard = memo(function PayoutSizesCard({
    model,
}: {
    readonly model: PayoutSizesCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    if (!isPending && model.count === 0) {
        return (
            <OverviewEmptyPanel
                icon={HandCoins}
                section={OverviewSectionId.PayoutSizes}
                title={t('payoutSizes.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            contentClassName="gap-6"
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.PayoutSizes}
        >
            <StatStrip
                items={[
                    {
                        id: 'mean',
                        label: t('payoutSizes.mean'),
                        value: model.mean,
                    },
                    {
                        id: 'median',
                        label: t('payoutSizes.median'),
                        value: model.median,
                    },
                    {
                        id: 'p10',
                        label: t('payoutSizes.p10'),
                        value: model.p10,
                    },
                    {
                        id: 'p90',
                        label: t('payoutSizes.p90'),
                        value: model.p90,
                    },
                ].filter((item) => isPending || hasFigure(item.value))}
            />
            <div className="flex flex-col gap-2">
                {isPending ? (
                    <ChartSkeleton />
                ) : (
                    <PayoutHistogram bins={model.histogram} />
                )}
                <p className="text-xs text-muted-foreground">
                    {isPending ? (
                        <PendingSentence
                            write={(width) =>
                                t('payoutSizes.bucketWidth', { width })
                            }
                        />
                    ) : (
                        t('payoutSizes.bucketWidth', {
                            width: model.bucketWidth,
                        })
                    )}
                </p>
            </div>
            <PayoutSizeTable
                columnLabel={t('columns.accountSize')}
                initialSorting={[{ desc: false, id: PayoutSizeColumn.Label }]}
                kind={DataTableKind.Comparison}
                rows={model.byAccountSize.map((row) => ({
                    count: row.count,
                    key: row.key,
                    label: row.accountSize,
                    mean: row.mean,
                    sortValues: {
                        count: row.sortValues.count,
                        label: row.sortValues.accountSize,
                        mean: row.sortValues.mean,
                    },
                }))}
                title={t('payoutSizes.byAccountSize')}
            />
            <PayoutSizeTable
                columnLabel={t('columns.firm')}
                kind={DataTableKind.Comparison}
                rows={model.byFirm.map((row) => ({
                    count: row.count,
                    key: row.key,
                    label: row.firm,
                    mean: row.mean,
                    sortValues: {
                        count: row.sortValues.count,
                        label: row.firm,
                        mean: row.sortValues.mean,
                    },
                }))}
                title={t('payoutSizes.byFirm')}
            />
            <PayoutSizeTable
                columnLabel={t('payoutSizes.stageHeader')}
                kind={DataTableKind.Sequence}
                rows={model.byStage.map((row) => ({
                    count: row.count,
                    key: row.key,
                    label: row.stage,
                    mean: row.mean,
                }))}
                title={t('payoutSizes.byStage')}
            />
            <PayoutSizeTable
                columnLabel={t('payoutSizes.balanceHeader')}
                kind={DataTableKind.Sequence}
                medianLabel={t('payoutSizes.medianPayout')}
                rows={model.byBalance.map((row) => ({
                    count: row.count,
                    key: row.key,
                    label: row.label,
                    mean: row.mean,
                    median: row.median,
                }))}
                title={t('payoutSizes.byBalance')}
            />
        </OverviewPanel>
    );
});

enum PayoutSizeColumn {
    Count = 'count',
    Label = 'label',
    Mean = 'mean',
    Median = 'median',
}

interface PayoutSizeRow {
    readonly count: string;
    readonly key: string;
    readonly label: string;
    readonly mean: string;
    readonly median?: string;
    readonly sortValues?: PayoutSizeSortValues;
}

interface PayoutSizeSortValues {
    readonly count: null | number;
    readonly label: null | number | string;
    readonly mean: null | number;
}

function PayoutHistogram({ bins }: { readonly bins: readonly HistogramBin[] }) {
    const { format, t } = useText('propOverview');
    const config: ChartConfig = {
        count: { color: 'var(--chart-1)', label: t('columns.payouts') },
    };
    const data = bins.map((bin) => ({
        center: bin.binCenter,
        count: bin.count,
    }));
    return (
        <ChartContainer config={config}>
            <BarChart
                data={data}
                margin={{ bottom: 28, left: 0, right: 12, top: 10 }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="center"
                    label={{
                        fontSize: 11,
                        offset: 12,
                        position: 'bottom',
                        value: t('payoutSizes.netPayout'),
                    }}
                    tickFormatter={(value: number) =>
                        format.compactCurrency(value / 100)
                    }
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    allowDecimals={false}
                    label={{
                        angle: -90,
                        fontSize: 11,
                        position: 'insideLeft',
                        value: t('columns.payouts'),
                    }}
                />
                <Bar
                    {...CHART_BAR_PROPS}
                    dataKey="count"
                    fill="var(--color-count)"
                    fillOpacity={0.75}
                />
            </BarChart>
        </ChartContainer>
    );
}

function payoutSizeColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
    columnLabel: string,
    medianLabel: string | undefined,
): DataTableColumn<PayoutSizeRow>[] {
    const columns: DataTableColumn<PayoutSizeRow>[] = [
        {
            accessorFn: (row) => row.sortValues?.label,
            cell: ({ row: { original: row } }) => row.label,
            header: columnLabel,
            id: PayoutSizeColumn.Label,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.sortValues?.count,
            cell: ({ row: { original: row } }) => row.count,
            header: t('payoutSizes.count'),
            id: PayoutSizeColumn.Count,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.sortValues?.mean,
            cell: ({ row }) => (
                <FigureText
                    reason={toolsT('missingReason.payoutMean')}
                    text={row.original.mean}
                />
            ),
            header: t('payoutSizes.meanPayout'),
            id: PayoutSizeColumn.Mean,
            meta: { align: DataTableAlign.End },
        },
    ];
    return medianLabel === undefined
        ? columns
        : [
              ...columns,
              {
                  cell: ({ row }) => (
                      <FigureText
                          reason={toolsT('missingReason.payoutMean')}
                          text={row.original.median ?? ''}
                      />
                  ),
                  header: medianLabel,
                  id: PayoutSizeColumn.Median,
                  meta: { align: DataTableAlign.End },
              },
          ];
}

function PayoutSizeTable({
    columnLabel,
    initialSorting,
    kind,
    medianLabel,
    rows,
    title,
}: {
    readonly columnLabel: string;
    readonly initialSorting?: React.ComponentProps<
        typeof OverviewTable
    >['initialSorting'];
    readonly kind: DataTableKind;
    readonly medianLabel?: string;
    readonly rows: readonly PayoutSizeRow[];
    readonly title: string;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (!isPending && rows.length === 0) return null;
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>{title}</PanelSubheading>
            <OverviewTable
                columns={payoutSizeColumns(t, toolsT, columnLabel, medianLabel)}
                data={[...rows]}
                initialSorting={initialSorting}
                kind={kind}
                rowId={(row) => row.key}
                skeletonRows={Math.max(1, rows.length)}
            />
        </div>
    );
}
