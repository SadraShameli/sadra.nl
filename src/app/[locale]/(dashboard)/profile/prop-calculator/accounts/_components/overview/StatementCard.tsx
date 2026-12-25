'use client';

import { CalendarRange } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PanelErrorBoundary } from '~/components/PanelErrorBoundary';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { useText } from '~/lib/i18n/useText';

import { MonthlyPayoutChart } from './MonthlyPayoutChart';
import { type StatementCardModel } from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';
import { PurchaseCohortsView } from './PurchaseCohortsView';

enum StatementCardColumn {
    CumulativeNet = 'cumulative-net',
    Growth = 'growth',
    MeetsTarget = 'meets-target',
    Month = 'month',
    Multiple = 'multiple',
    Net = 'net',
    PayoutCount = 'payout-count',
    PayoutsReceived = 'payouts-received',
    Spend = 'spend',
    Trailing3MonthMultiple = 'trailing-3-month-multiple',
}

enum StatementView {
    ByPurchaseCohort = 'by-purchase-cohort',
    CashByMonth = 'cash-by-month',
}

const PENDING_MONTHS = 2;

export const StatementCard = memo(function StatementCard({
    model,
}: {
    readonly model: StatementCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    return !isPending && model.months.length === 0 ? (
        <OverviewEmptyPanel
            icon={CalendarRange}
            section={OverviewSectionId.Statement}
            title={t('statement.emptyTitle')}
        />
    ) : (
        <OverviewPanel
            info={model.caveat}
            section={OverviewSectionId.Statement}
        >
            <PanelErrorBoundary section={t('statement.chart.section')}>
                <MonthlyPayoutChart
                    points={model.chart}
                    targetDollars={model.targetDollars}
                />
            </PanelErrorBoundary>
            <Tabs
                className="flex flex-col gap-1"
                defaultValue={StatementView.CashByMonth}
            >
                <TabsList className="self-start">
                    <TabsTrigger value={StatementView.CashByMonth}>
                        {t('statement.monthTab')}
                    </TabsTrigger>
                    <TabsTrigger value={StatementView.ByPurchaseCohort}>
                        {t('statement.cohorts.tab')}
                    </TabsTrigger>
                </TabsList>
                <TabsContent value={StatementView.CashByMonth}>
                    <PanelErrorBoundary section={t('statement.monthTab')}>
                        <CashByMonthTable model={model} />
                    </PanelErrorBoundary>
                </TabsContent>
                <TabsContent value={StatementView.ByPurchaseCohort}>
                    <PanelErrorBoundary
                        section={t('statement.cohorts.section')}
                    >
                        <PurchaseCohortsView rows={model.purchaseCohorts} />
                    </PanelErrorBoundary>
                </TabsContent>
            </Tabs>
        </OverviewPanel>
    );
});

function CashByMonthTable({ model }: { readonly model: StatementCardModel }) {
    const text = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const { format, t } = text;
    return (
        <OverviewTable
            columns={[
                {
                    cell: ({ row }) => (
                        <span className="tabular-nums">
                            {format.month(row.original.month)}
                            {row.original.isPartial && (
                                <span className="ml-1 text-xs text-muted-foreground">
                                    {t('statement.partial')}
                                </span>
                            )}
                        </span>
                    ),
                    header: t('columns.month'),
                    id: StatementCardColumn.Month,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row }) => <FigureText text={row.original.spend} />,
                    header: t('columns.spend'),
                    id: StatementCardColumn.Spend,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText text={row.original.payouts} />
                    ),
                    header: t('statement.payoutsReceived'),
                    id: StatementCardColumn.PayoutsReceived,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText text={row.original.payoutCount} />
                    ),
                    header: t('statement.payoutCount'),
                    id: StatementCardColumn.PayoutCount,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => <FigureText text={row.original.net} />,
                    header: t('columns.net'),
                    id: StatementCardColumn.Net,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText text={row.original.cumulativeNet} />
                    ),
                    header: t('statement.cumulativeNet'),
                    id: StatementCardColumn.CumulativeNet,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText
                            reason={toolsT('missingReason.monthSpend')}
                            text={row.original.multiple}
                        />
                    ),
                    header: t('columns.multiple'),
                    id: StatementCardColumn.Multiple,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText
                            reason={toolsT('missingReason.monthSpend')}
                            text={row.original.trailingThreeMonthMultiple}
                        />
                    ),
                    header: t('statement.trailingMultiple'),
                    id: StatementCardColumn.Trailing3MonthMultiple,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText
                            reason={
                                row.original.isPartial
                                    ? t('statement.growthPartial')
                                    : toolsT('missingReason.growth')
                            }
                            text={row.original.payoutGrowth}
                        />
                    ),
                    header: t('statement.growth'),
                    id: StatementCardColumn.Growth,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText
                            reason={toolsT('missingReason.target')}
                            text={meetsTargetLabel(text, row.original)}
                        />
                    ),
                    header: t('statement.meetsTarget'),
                    id: StatementCardColumn.MeetsTarget,
                },
            ]}
            data={[...model.months]}
            kind={DataTableKind.Sequence}
            rowId={(row) => row.key}
            skeletonRows={PENDING_MONTHS}
        />
    );
}

function meetsTargetLabel(
    { format, t }: OverviewText,
    {
        isPartial,
        meetsMultipleTarget,
        meetsPayoutTarget,
    }: StatementCardModel['months'][number],
): string {
    if (meetsPayoutTarget === null && meetsMultipleTarget === null) {
        return format.notApplicable;
    }
    const wasMet = (meetsPayoutTarget ?? true) && (meetsMultipleTarget ?? true);
    if (wasMet) return t('statement.met');
    return t(isPartial ? 'statement.notMetYet' : 'statement.notMet');
}
