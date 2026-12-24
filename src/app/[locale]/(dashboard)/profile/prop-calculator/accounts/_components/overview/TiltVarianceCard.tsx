import { Scale } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';

import { type TiltVarianceCardModel } from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum TiltVarianceCardColumn {
    Firm = 'firm',
    Month = 'month',
    NetCash = 'net-cash',
    NetWithoutViolations = 'net-without-violations',
    ViolationCost = 'violation-cost',
}

export const TiltVarianceCard = memo(function TiltVarianceCard({
    model,
}: {
    readonly model: TiltVarianceCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    return (
        <OverviewPanel
            info={model.disclosure}
            section={OverviewSectionId.TiltVariance}
        >
            {!isPending && model.rows.length === 0 ? (
                <EmptyState
                    icon={Scale}
                    size={EmptyStateSize.Compact}
                    title={t('tilt.emptyTitle')}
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
                            id: TiltVarianceCardColumn.Firm,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.month,
                            cell: ({ row }) => (
                                <>{format.month(row.original.month)}</>
                            ),
                            header: t('columns.month'),
                            id: TiltVarianceCardColumn.Month,
                        },
                        {
                            accessorFn: (row) => row.sortValues.netCash,
                            cell: ({ row }) => (
                                <FigureText text={row.original.netCash} />
                            ),
                            header: t('tilt.netCash'),
                            id: TiltVarianceCardColumn.NetCash,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.violationCost,
                            cell: ({ row }) => (
                                <FigureText text={row.original.violationCost} />
                            ),
                            header: t('tilt.violationCost'),
                            id: TiltVarianceCardColumn.ViolationCost,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.netWithoutViolations,
                            cell: ({ row }) => (
                                <FigureText
                                    text={row.original.netWithoutViolations}
                                />
                            ),
                            header: t('tilt.netWithout'),
                            id: TiltVarianceCardColumn.NetWithoutViolations,
                            meta: { align: DataTableAlign.End },
                        },
                    ]}
                    data={[...model.rows]}
                    initialSorting={[
                        { desc: false, id: TiltVarianceCardColumn.Month },
                    ]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.unpricedNote !== null && (
                <WarningNote className="text-xs">
                    {model.unpricedNote}
                </WarningNote>
            )}
            {model.droppedNote !== null && (
                <WarningNote className="text-xs">
                    {model.droppedNote}
                </WarningNote>
            )}
        </OverviewPanel>
    );
});
