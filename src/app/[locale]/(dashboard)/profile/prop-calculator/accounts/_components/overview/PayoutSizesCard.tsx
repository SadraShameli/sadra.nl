'use client';

import { HandCoins } from 'lucide-react';
import { memo, useMemo } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { HistogramChart } from '~/components/ui/chart/histogram-chart';
import { roundBins } from '~/components/ui/chart/round-bins';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type PayoutSizesCardModel } from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

const FEWEST_GROUPS = 2;
const MAX_PAYOUT_BINS = 16;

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
                        caption: model.meanCaption,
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
            {isPending ? (
                <ChartSkeleton />
            ) : (
                <PayoutHistogram sizes={model.sizesDollars} />
            )}
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <PayoutSizeTable
                    columnLabel={t('columns.accountSize')}
                    rows={model.byAccountSize.map((row) => ({
                        count: row.count,
                        key: row.key,
                        label: row.accountSize,
                        mean: row.mean,
                    }))}
                    title={t('payoutSizes.byAccountSize')}
                />
                <PayoutSizeTable
                    columnLabel={t('columns.firm')}
                    rows={model.byFirm
                        .toSorted(
                            (left, right) =>
                                (right.sortValues.mean ?? 0) -
                                (left.sortValues.mean ?? 0),
                        )
                        .map((row) => ({
                            count: row.count,
                            key: row.key,
                            label: row.firm,
                            mean: row.mean,
                        }))}
                    title={t('payoutSizes.byFirm')}
                />
                <PayoutSizeTable
                    columnLabel={t('payoutSizes.stageHeader')}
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
                    hasMedian
                    rows={model.byBalance
                        .filter(({ count }) => count !== '0')
                        .map((row) => ({
                            count: row.count,
                            key: row.key,
                            label: row.label,
                            mean: row.mean,
                            median: row.median,
                        }))}
                    title={t('payoutSizes.byBalance')}
                />
            </div>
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
}

function PayoutHistogram({ sizes }: { readonly sizes: readonly number[] }) {
    const { format, t } = useText('propOverview');
    const bins = useMemo(
        () => roundBins(sizes, { maxBins: MAX_PAYOUT_BINS }),
        [sizes],
    );
    return (
        <HistogramChart
            bins={bins}
            countLabel={t('columns.payouts')}
            tickTextOf={(scale) => currencyTicks(format, scale)}
            xAxisLabel={t('payoutSizes.netPayout')}
        />
    );
}

function payoutSizeColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
    columnLabel: string,
    hasMedian: boolean,
): DataTableColumn<PayoutSizeRow>[] {
    return [
        {
            cell: ({ row: { original: row } }) => row.label,
            header: columnLabel,
            id: PayoutSizeColumn.Label,
            meta: { isRowHeader: true },
        },
        {
            cell: ({ row: { original: row } }) => row.count,
            header: t('payoutSizes.count'),
            id: PayoutSizeColumn.Count,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row }) => (
                <FigureText
                    reason={toolsT('missingReason.payoutMean')}
                    text={row.original.mean}
                />
            ),
            header: t('payoutSizes.mean'),
            id: PayoutSizeColumn.Mean,
            meta: { align: DataTableAlign.End },
        },
        ...(hasMedian
            ? [
                  {
                      cell: ({ row }) => (
                          <FigureText
                              reason={toolsT('missingReason.payoutMean')}
                              text={row.original.median ?? ''}
                          />
                      ),
                      header: t('payoutSizes.median'),
                      id: PayoutSizeColumn.Median,
                      meta: { align: DataTableAlign.End },
                  } satisfies DataTableColumn<PayoutSizeRow>,
              ]
            : []),
    ];
}

function PayoutSizeTable({
    columnLabel,
    hasMedian = false,
    rows,
    title,
}: {
    readonly columnLabel: string;
    readonly hasMedian?: boolean;
    readonly rows: readonly PayoutSizeRow[];
    readonly title: string;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (!isPending && rows.length < FEWEST_GROUPS) return null;
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>{title}</PanelSubheading>
            <OverviewTable
                columns={payoutSizeColumns(t, toolsT, columnLabel, hasMedian)}
                data={[...rows]}
                kind={DataTableKind.Sequence}
                narrowLayout={DataTableNarrowLayout.Scroll}
                rowId={(row) => row.key}
                skeletonRows={Math.max(1, rows.length)}
                tableClassName="md:table-fixed"
            />
        </div>
    );
}
