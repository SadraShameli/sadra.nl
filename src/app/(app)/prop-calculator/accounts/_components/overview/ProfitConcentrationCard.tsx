import { PieChart } from 'lucide-react';
import { memo } from 'react';

import { MISSING_REASON } from '~/app/(app)/prop-calculator/_components/missingReasons';
import { FigureText } from '~/app/(app)/prop-calculator/accounts/_components/FigureText';
import { DataTable, DataTableAlign } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';

import { type ProfitConcentrationCardModel } from './overviewModel';
import { infoLinesOf, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';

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
    return (
        <OverviewPanel
            description={model.thresholdNote}
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.ProfitConcentration}
        >
            {model.rows.length === 0 ? (
                <EmptyState
                    icon={PieChart}
                    size={EmptyStateSize.Compact}
                    title="No account at a modeled firm yet"
                />
            ) : (
                <DataTable
                    columns={[
                        {
                            cell: ({ row }) => (
                                <FigureText text={row.original.firm} />
                            ),
                            header: 'Firm',
                            id: ProfitConcentrationCardColumn.Firm,
                            meta: { isRowHeader: true },
                        },
                        {
                            cell: ({ row }) => (
                                <>
                                    {row.original.inProfit} of{' '}
                                    {row.original.fundedAccounts}
                                </>
                            ),
                            header: 'Funded accounts in profit',
                            id: ProfitConcentrationCardColumn.FundedAccountsInProfit,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            cell: ({ row }) => (
                                <FigureText text={row.original.withdrawable} />
                            ),
                            header: 'Withdrawable above the retained cushion',
                            id: ProfitConcentrationCardColumn.WithdrawableAboveTheRetainedCushion,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            cell: ({ row }) => (
                                <FigureText
                                    reason={MISSING_REASON.withdrawableShare}
                                    text={row.original.withdrawableShare}
                                />
                            ),
                            header: 'Share of your withdrawable',
                            id: ProfitConcentrationCardColumn.ShareOfYourWithdrawable,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            cell: ({ row }) => (
                                <FigureText text={row.original.recentPayouts} />
                            ),
                            header: 'Recent payouts',
                            id: ProfitConcentrationCardColumn.RecentPayouts,
                        },
                        {
                            cell: ({ row }) => (
                                <FigureText
                                    text={row.original.sinceMovedLive}
                                />
                            ),
                            header: 'Since the last move live',
                            id: ProfitConcentrationCardColumn.SinceTheLastMoveLive,
                        },
                    ]}
                    data={[...model.rows]}
                    isSortable={false}
                    pageSize={null}
                    rowId={(row) => row.key}
                />
            )}
            {model.caveats.length > 0 && (
                <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                    {model.caveats.map((caveat) => (
                        <li key={caveat}>{caveat}</li>
                    ))}
                </ul>
            )}
        </OverviewPanel>
    );
});
