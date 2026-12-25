import { ShoppingCart } from 'lucide-react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    DataTableCardPriority,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type PurchaseCohortRow } from './overviewModel';
import { OverviewTable } from './OverviewTable';

enum PurchaseCohortsViewColumn {
    InProgress = 'in-progress',
    Payouts = 'payouts',
    PurchaseMonth = 'purchase-month',
    RealizedMultipleEnded = 'realized-multiple-ended',
    Spend = 'spend',
    ToDateMultiple = 'to-date-multiple',
}

export function PurchaseCohortsView({
    rows,
}: {
    readonly rows: readonly PurchaseCohortRow[];
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (!isPending && rows.length === 0) {
        return (
            <EmptyState
                icon={ShoppingCart}
                size={EmptyStateSize.Compact}
                title={t('statement.cohorts.emptyTitle')}
            />
        );
    }
    return (
        <OverviewTable
            columns={[
                {
                    cell: ({ row }) => (
                        <span className="tabular-nums">
                            {format.month(row.original.month)}
                        </span>
                    ),
                    header: t('statement.cohorts.month'),
                    id: PurchaseCohortsViewColumn.PurchaseMonth,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row }) => <FigureText text={row.original.spend} />,
                    header: t('columns.spend'),
                    id: PurchaseCohortsViewColumn.Spend,
                    meta: {
                        align: DataTableAlign.End,
                        cardPriority: DataTableCardPriority.Main,
                    },
                },
                {
                    cell: ({ row }) => (
                        <FigureText text={row.original.payouts} />
                    ),
                    header: t('columns.payouts'),
                    id: PurchaseCohortsViewColumn.Payouts,
                    meta: {
                        align: DataTableAlign.End,
                        cardPriority: DataTableCardPriority.Main,
                    },
                },
                {
                    cell: ({ row }) => (
                        <FigureText
                            reason={toolsT('missingReason.roundEnded')}
                            text={row.original.realizedMultiple}
                        />
                    ),
                    header: t('statement.cohorts.realizedMultiple'),
                    id: PurchaseCohortsViewColumn.RealizedMultipleEnded,
                    meta: { align: DataTableAlign.End },
                },
                {
                    cell: ({ row }) => (
                        <FigureText
                            reason={toolsT('missingReason.monthSpend')}
                            text={row.original.toDateMultiple}
                        />
                    ),
                    header: t('statement.cohorts.toDate'),
                    id: PurchaseCohortsViewColumn.ToDateMultiple,
                    meta: {
                        align: DataTableAlign.End,
                        cardPriority: DataTableCardPriority.Main,
                    },
                },
                {
                    cell: ({ row }) => (
                        <FigureText text={row.original.inProgressCount} />
                    ),
                    header: t('statement.cohorts.inProgress'),
                    id: PurchaseCohortsViewColumn.InProgress,
                    meta: { align: DataTableAlign.End },
                },
            ]}
            data={[...rows].toReversed()}
            kind={DataTableKind.Sequence}
            rowId={(row) => row.key}
        />
    );
}
