import { ShieldCheck } from 'lucide-react';
import { memo } from 'react';

import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { type AccountsText, ruleViolationKindLabel } from '~/lib/prop-accounts';

import { type ViolationsCardModel } from './overviewModel';
import { infoLinesOf, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum ViolationKindColumn {
    Cost = 'cost',
    Count = 'count',
    Kind = 'kind',
}

type ViolationKindRow = ViolationsCardModel['byKind'][number];

function violationKindColumns(
    t: OverviewText['t'],
    accountsText: AccountsText,
): DataTableColumn<ViolationKindRow>[] {
    return [
        {
            accessorFn: (row) => ruleViolationKindLabel(accountsText, row.kind),
            header: t('violations.kind'),
            id: ViolationKindColumn.Kind,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.count,
            header: t('violations.count'),
            id: ViolationKindColumn.Count,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.costCents,
            cell: ({ row }) => row.original.cost,
            header: t('violations.cost'),
            id: ViolationKindColumn.Cost,
            meta: { align: DataTableAlign.End },
        },
    ];
}

export const ViolationsCard = memo(function ViolationsCard({
    model,
}: {
    readonly model: ViolationsCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    const accountsText = useText('propAccounts');
    return (
        <OverviewPanel
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Violations}
        >
            {!isPending && model.byKind.length === 0 ? (
                <EmptyState
                    icon={ShieldCheck}
                    size={EmptyStateSize.Compact}
                    title={t('violations.emptyTitle')}
                />
            ) : (
                <>
                    <StatStrip
                        items={[
                            {
                                id: 'total-cost',
                                label: t('violations.totalCost'),
                                value: model.netCost,
                            },
                            {
                                id: 'share-of-net-cash',
                                label: t('violations.shareOfNetCash'),
                                value:
                                    model.netCostShareOfNetCash ??
                                    format.notApplicable,
                            },
                            {
                                id: 'logged-by-you',
                                label: t('violations.logged'),
                                value: format.count(model.manualCount),
                            },
                            {
                                id: 'detected-from-journal',
                                label: t('violations.detected'),
                                value: format.count(model.detectedCount),
                            },
                        ].filter((item) => isPending || hasFigure(item.value))}
                    />
                    <OverviewTable
                        columns={violationKindColumns(t, accountsText)}
                        data={[...model.byKind]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                    />
                </>
            )}
        </OverviewPanel>
    );
});
