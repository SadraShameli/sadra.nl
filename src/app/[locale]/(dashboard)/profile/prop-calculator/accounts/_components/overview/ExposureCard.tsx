import { ShieldAlert } from 'lucide-react';
import { memo } from 'react';

import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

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
    Basis = 'basis',
    Cushion = 'cushion',
    FirstTradeRisk = 'first-trade-risk',
    MaximumDailyLoss = 'maximum-daily-loss',
    ShareOfCushionAtRisk = 'share-of-cushion-at-risk',
}

enum CopyGroupExposureColumn {
    Accounts = 'accounts',
    CombinedCushion = 'combined-cushion',
    CopyGroup = 'copy-group',
    MaximumDailyLoss = 'maximum-daily-loss',
    ShareOfCushionAtRisk = 'share-of-cushion-at-risk',
}

type ExposureAccountRow = ExposureCardModel['accounts'][number];

interface ExposureDisplayRow extends ExposureAccountRow {
    readonly reason: null | string;
}

export const ExposureCard = memo(function ExposureCard({
    model,
}: {
    readonly model: ExposureCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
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
    const accountRows: readonly ExposureDisplayRow[] = [
        ...model.accounts.map((row) => ({ ...row, reason: null })),
        ...model.unavailable.map((row) => ({
            account: row.account,
            basis: format.notApplicable,
            cushion: format.notApplicable,
            firstTradeRisk: format.notApplicable,
            key: row.key,
            maxDailyLoss: format.notApplicable,
            reason: sentenceOf(row.reason),
            shareOfCushionAtRisk: format.notApplicable,
            sortValues: {
                cushion: null,
                firstTradeRisk: null,
                maxDailyLoss: null,
                shareOfCushionAtRisk: null,
            },
        })),
    ];
    return (
        <OverviewPanel
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Exposure}
        >
            {(isPending || accountRows.length > 0) && (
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
                                    reason={row.original.reason ?? undefined}
                                    text={row.original.firstTradeRisk}
                                />
                            ),
                            header: t('exposure.firstTradeRisk'),
                            id: AccountExposureColumn.FirstTradeRisk,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.maxDailyLoss,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={row.original.reason ?? undefined}
                                    text={row.original.maxDailyLoss}
                                />
                            ),
                            header: t('columns.maxDailyLoss'),
                            id: AccountExposureColumn.MaximumDailyLoss,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.cushion,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={row.original.reason ?? undefined}
                                    text={row.original.cushion}
                                />
                            ),
                            header: t('columns.cushion'),
                            id: AccountExposureColumn.Cushion,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.shareOfCushionAtRisk,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={
                                        row.original.reason ??
                                        toolsT('missingReason.atRiskShare')
                                    }
                                    text={row.original.shareOfCushionAtRisk}
                                />
                            ),
                            header: t('columns.shareOfCushionAtRisk'),
                            id: AccountExposureColumn.ShareOfCushionAtRisk,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.reason === null ? row.basis : null,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={row.original.reason ?? undefined}
                                    text={row.original.basis}
                                />
                            ),
                            header: t('exposure.basisHeader'),
                            id: AccountExposureColumn.Basis,
                        },
                    ]}
                    data={[...accountRows]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.groups.length > 0 && (
                <OverviewTable
                    aria-label={t('exposure.groupsLabel')}
                    columns={[
                        {
                            accessorFn: (row) => row.group,
                            cell: ({ row }) => (
                                <>
                                    {row.original.group}
                                    <span className="block text-xs text-muted-foreground">
                                        {row.original.note}
                                    </span>
                                </>
                            ),
                            header: t('exposure.copyGroup'),
                            id: CopyGroupExposureColumn.CopyGroup,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.accounts,
                            cell: ({ row }) => <>{row.original.accounts}</>,
                            header: t('columns.accounts'),
                            id: CopyGroupExposureColumn.Accounts,
                        },
                        {
                            accessorFn: (row) => row.sortValues.maxDailyLoss,
                            cell: ({ row }) => <>{row.original.maxDailyLoss}</>,
                            header: t('columns.maxDailyLoss'),
                            id: CopyGroupExposureColumn.MaximumDailyLoss,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.totalCushion,
                            cell: ({ row }) => <>{row.original.totalCushion}</>,
                            header: t('exposure.combinedCushion'),
                            id: CopyGroupExposureColumn.CombinedCushion,
                            meta: { align: DataTableAlign.End },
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
                />
            )}
        </OverviewPanel>
    );
});
