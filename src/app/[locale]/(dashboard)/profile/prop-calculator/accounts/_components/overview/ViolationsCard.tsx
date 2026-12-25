import { ShieldCheck } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';

import { type ViolationsCardModel } from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum ViolationColumn {
    Account = 'account',
    Cost = 'cost',
    Date = 'date',
    Kind = 'kind',
    Source = 'source',
}

export const ViolationsCard = memo(function ViolationsCard({
    model,
}: {
    readonly model: ViolationsCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    if (!isPending && model.rows.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={ShieldCheck}
                section={OverviewSectionId.Violations}
                title={t('violations.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            description={
                isPending ? (
                    <SkeletonText className="w-72" />
                ) : (
                    t('violations.total', {
                        cost: model.netCost,
                        share: model.netCostShareOfNetCash ?? 'none',
                    })
                )
            }
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Violations}
        >
            <OverviewTable
                columns={[
                    {
                        accessorFn: (row) => row.account,
                        cell: ({ row }) => (
                            <Link
                                className="underline-offset-4 hover:underline"
                                href={row.original.href}
                            >
                                {row.original.account}
                            </Link>
                        ),
                        header: t('columns.account'),
                        id: ViolationColumn.Account,
                        meta: { isRowHeader: true },
                    },
                    {
                        accessorFn: (row) => row.kind,
                        header: t('violations.kind'),
                        id: ViolationColumn.Kind,
                    },
                    {
                        accessorFn: (row) => row.costCents,
                        cell: ({ row }) => (
                            <FigureText
                                reason={t('violations.noCost')}
                                text={row.original.cost}
                            />
                        ),
                        header: t('violations.cost'),
                        id: ViolationColumn.Cost,
                        meta: { align: DataTableAlign.End },
                    },
                    {
                        accessorFn: (row) => row.occurredOn,
                        cell: ({ row }) => format.date(row.original.occurredOn),
                        header: t('timeline.date'),
                        id: ViolationColumn.Date,
                        meta: { kind: DataTableColumnKind.Date },
                    },
                    {
                        accessorFn: (row) => row.source,
                        header: t('columns.source'),
                        id: ViolationColumn.Source,
                    },
                ]}
                data={[...model.rows]}
                initialSorting={[{ desc: true, id: ViolationColumn.Date }]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
                skeletonRows={2}
            />
        </OverviewPanel>
    );
});
