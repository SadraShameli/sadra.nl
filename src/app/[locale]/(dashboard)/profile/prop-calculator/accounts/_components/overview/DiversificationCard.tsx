import { PieChart } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import {
    type DiversificationCardModel,
    type FirmShareRow,
} from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum DiversificationCardColumn {
    Amount = 'amount',
    Firm = 'firm',
    Share = 'share',
}

export const DiversificationCard = memo(function DiversificationCard({
    model,
}: {
    readonly model: DiversificationCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    if (
        !isPending &&
        model.funding.length === 0 &&
        model.payouts.length === 0
    ) {
        return (
            <OverviewEmptyPanel
                description={t('diversification.emptyDescription')}
                icon={PieChart}
                section={OverviewSectionId.Diversification}
                title={t('diversification.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            contentClassName="grid items-start gap-6 lg:grid-cols-2"
            section={OverviewSectionId.Diversification}
        >
            <ShareTable
                emptyTitle={t('diversification.noFunding')}
                rows={model.funding}
                title={t('diversification.funding')}
            />
            <ShareTable
                emptyTitle={t('diversification.noPayout')}
                rows={model.payouts}
                title={t('diversification.payouts')}
            />
        </OverviewPanel>
    );
});

function ShareTable({
    emptyTitle,
    rows,
    title,
}: {
    readonly emptyTitle: string;
    readonly rows: readonly FirmShareRow[];
    readonly title: string;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>{title}</PanelSubheading>
            {!isPending && rows.length === 0 ? (
                <EmptyState size={EmptyStateSize.Compact} title={emptyTitle} />
            ) : (
                <OverviewTable
                    columns={[
                        {
                            accessorFn: (row) => row.firm,
                            cell: ({ row }) => (
                                <FigureText text={row.original.firm} />
                            ),
                            header: t('columns.firm'),
                            id: DiversificationCardColumn.Firm,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.sortValues.amount,
                            cell: ({ row }) => (
                                <FigureText text={row.original.amount} />
                            ),
                            header: t('columns.amount'),
                            id: DiversificationCardColumn.Amount,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.share,
                            cell: ({ row }) => (
                                <FigureText text={row.original.share} />
                            ),
                            header: t('diversification.share'),
                            id: DiversificationCardColumn.Share,
                            meta: { align: DataTableAlign.End },
                        },
                    ]}
                    data={[...rows]}
                    initialSorting={[
                        { desc: true, id: DiversificationCardColumn.Amount },
                    ]}
                    kind={DataTableKind.Comparison}
                    narrowLayout={DataTableNarrowLayout.Scroll}
                    rowId={(row) => row.key}
                />
            )}
        </div>
    );
}
