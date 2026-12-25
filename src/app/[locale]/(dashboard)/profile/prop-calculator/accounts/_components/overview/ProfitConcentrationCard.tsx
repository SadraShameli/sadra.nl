import { PieChart } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import { type ProfitConcentrationCardModel } from './overviewModel';
import { infoLinesOf, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum ProfitConcentrationCardColumn {
    Firm = 'firm',
    FundedAccountsInProfit = 'funded-accounts-in-profit',
    RecentPayouts = 'recent-payouts',
    ShareOfYourWithdrawable = 'share-of-your-withdrawable',
    SinceTheLastMoveLive = 'since-the-last-move-live',
    WithdrawableAboveTheRetainedCushion = 'withdrawable-above-the-retained-cushion',
}

export const ProfitConcentrationCard = memo(function ProfitConcentrationCard({
    model,
}: {
    readonly model: ProfitConcentrationCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const rows = model.rows.filter(
        ({ sortValues }) =>
            sortValues.inProfit !== 0 ||
            sortValues.withdrawable !== 0 ||
            sortValues.sinceMovedLive !== 0,
    );
    return (
        <OverviewPanel
            description={
                isPending ? (
                    <SkeletonText className="w-72" />
                ) : (
                    model.thresholdNote
                )
            }
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.ProfitConcentration}
        >
            {!isPending && rows.length === 0 ? (
                <EmptyState
                    icon={PieChart}
                    size={EmptyStateSize.Compact}
                    title={t('concentration.emptyTitle')}
                />
            ) : (
                <OverviewTable
                    columns={[
                        {
                            accessorFn: (row) => row.firm,
                            cell: ({ row }) => (
                                <FigureText text={row.original.firm} />
                            ),
                            header: t('columns.firm'),
                            id: ProfitConcentrationCardColumn.Firm,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.sortValues.inProfit,
                            cell: ({ row }) => (
                                <>
                                    {t('concentration.inProfit', {
                                        count: row.original.inProfit,
                                        total: row.original.fundedAccounts,
                                    })}
                                </>
                            ),
                            header: t('concentration.inProfitHeader'),
                            id: ProfitConcentrationCardColumn.FundedAccountsInProfit,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.withdrawable,
                            cell: ({ row }) => (
                                <FigureText text={row.original.withdrawable} />
                            ),
                            header: t('concentration.withdrawable'),
                            id: ProfitConcentrationCardColumn.WithdrawableAboveTheRetainedCushion,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.withdrawableShare,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={toolsT(
                                        'missingReason.withdrawableShare',
                                    )}
                                    text={row.original.withdrawableShare}
                                />
                            ),
                            header: t('concentration.withdrawableShare'),
                            id: ProfitConcentrationCardColumn.ShareOfYourWithdrawable,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.recentPayouts,
                            cell: ({ row }) => (
                                <FigureText text={row.original.recentPayouts} />
                            ),
                            header: t('concentration.recentPayoutsHeader'),
                            id: ProfitConcentrationCardColumn.RecentPayouts,
                        },
                        {
                            accessorFn: (row) => row.sortValues.sinceMovedLive,
                            cell: ({ row }) => (
                                <FigureText
                                    text={row.original.sinceMovedLive}
                                />
                            ),
                            header: t('concentration.sinceLiveHeader'),
                            id: ProfitConcentrationCardColumn.SinceTheLastMoveLive,
                        },
                    ]}
                    data={rows}
                    initialSorting={[
                        {
                            desc: true,
                            id: ProfitConcentrationCardColumn.WithdrawableAboveTheRetainedCushion,
                        },
                    ]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.caveats.length > 0 && (
                <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
                    {model.caveats.map((caveat) => (
                        <li key={caveat}>{caveat}</li>
                    ))}
                </ul>
            )}
        </OverviewPanel>
    );
});
