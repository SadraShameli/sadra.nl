import { ShieldAlert } from 'lucide-react';
import { memo } from 'react';

import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    DataTableCardPriority,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { LeftOutAccounts } from './LeftOutAccounts';
import {
    type ExposureCardModel,
    isAwaitingOnlySnapshots,
} from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum AccountExposureColumn {
    Account = 'account',
    Cushion = 'cushion',
    FirstTradeRisk = 'first-trade-risk',
    MaximumDailyLoss = 'maximum-daily-loss',
    ShareOfCushionAtRisk = 'share-of-cushion-at-risk',
}

enum CopyGroupExposureColumn {
    CombinedCushion = 'combined-cushion',
    CopyGroup = 'copy-group',
    MaximumDailyLoss = 'maximum-daily-loss',
    ShareOfCushionAtRisk = 'share-of-cushion-at-risk',
}

export const ExposureCard = memo(function ExposureCard({
    model,
}: {
    readonly model: ExposureCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (
        !isPending &&
        model.accounts.length === 0 &&
        model.groups.length === 0 &&
        isAwaitingOnlySnapshots(model.unavailable)
    ) {
        return (
            <OverviewEmptyPanel
                action={<EnterBalancesButton />}
                description={t('exposure.emptyDescription')}
                icon={ShieldAlert}
                section={OverviewSectionId.Exposure}
                title={t('exposure.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Exposure}
        >
            {(isPending || model.accounts.length > 0) && (
                <OverviewTable
                    columns={[
                        {
                            accessorFn: (row) => row.account,
                            cell: ({ row }) => <>{row.original.account}</>,
                            header: t('columns.account'),
                            id: AccountExposureColumn.Account,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.sortValues.firstTradeRisk,
                            cell: ({ row }) => (
                                <FigureText
                                    text={row.original.firstTradeRisk}
                                />
                            ),
                            header: t('exposure.firstTradeRisk'),
                            id: AccountExposureColumn.FirstTradeRisk,
                            meta: {
                                align: DataTableAlign.End,
                                cardPriority: DataTableCardPriority.Detail,
                            },
                        },
                        {
                            accessorFn: (row) => row.sortValues.maxDailyLoss,
                            cell: ({ row }) => (
                                <FigureText text={row.original.maxDailyLoss} />
                            ),
                            header: t('columns.maxDailyLoss'),
                            id: AccountExposureColumn.MaximumDailyLoss,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.cushion,
                            cell: ({ row }) => (
                                <FigureText text={row.original.cushion} />
                            ),
                            header: t('columns.cushion'),
                            id: AccountExposureColumn.Cushion,
                            meta: {
                                align: DataTableAlign.End,
                                cardPriority: DataTableCardPriority.Detail,
                            },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.shareOfCushionAtRisk,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={toolsT('missingReason.atRiskShare')}
                                    text={row.original.shareOfCushionAtRisk}
                                />
                            ),
                            header: t('columns.shareOfCushionAtRisk'),
                            id: AccountExposureColumn.ShareOfCushionAtRisk,
                            meta: { align: DataTableAlign.End },
                        },
                    ]}
                    data={[...model.accounts]}
                    initialSorting={[
                        {
                            desc: true,
                            id: AccountExposureColumn.ShareOfCushionAtRisk,
                        },
                    ]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            <LeftOutAccounts accounts={model.unavailable} />
            {model.groups.length > 0 && (
                <>
                    <PanelSubheading>
                        {t('exposure.groupsLabel')}
                    </PanelSubheading>
                    <OverviewTable
                        aria-label={t('exposure.groupsLabel')}
                        columns={[
                            {
                                accessorFn: (row) => row.group,
                                cell: ({ row }) => (
                                    <>
                                        {row.original.group}
                                        <span className="block text-xs font-normal text-muted-foreground">
                                            {row.original.accounts}
                                        </span>
                                    </>
                                ),
                                header: t('exposure.copyGroup'),
                                id: CopyGroupExposureColumn.CopyGroup,
                                meta: { isLongText: true, isRowHeader: true },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.maxDailyLoss,
                                cell: ({ row }) => (
                                    <>{row.original.maxDailyLoss}</>
                                ),
                                header: t('columns.maxDailyLoss'),
                                id: CopyGroupExposureColumn.MaximumDailyLoss,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.totalCushion,
                                cell: ({ row }) => (
                                    <>{row.original.totalCushion}</>
                                ),
                                header: t('exposure.combinedCushion'),
                                id: CopyGroupExposureColumn.CombinedCushion,
                                meta: {
                                    align: DataTableAlign.End,
                                    cardPriority: DataTableCardPriority.Detail,
                                },
                            },
                            {
                                accessorFn: (row) =>
                                    row.sortValues.shareOfCushionAtRisk,
                                cell: ({ row }) => (
                                    <>{row.original.shareOfCushionAtRisk}</>
                                ),
                                header: t('columns.shareOfCushionAtRisk'),
                                id: CopyGroupExposureColumn.ShareOfCushionAtRisk,
                                meta: { align: DataTableAlign.End },
                            },
                        ]}
                        data={[...model.groups]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.key}
                        skeletonRows={2}
                    />
                </>
            )}
        </OverviewPanel>
    );
});
