import { ShieldAlert } from 'lucide-react';
import { memo } from 'react';

import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/EnterBalancesButton';
import { FigureText } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/FigureText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/sentenceText';
import { DataTable, DataTableAlign } from '~/components/ui/data-table';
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
    const { format, t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    if (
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
        })),
    ];
    return (
        <OverviewPanel
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.Exposure}
        >
            {accountRows.length > 0 && (
                <DataTable
                    columns={[
                        {
                            cell: ({ row }) => <>{row.original.account}</>,
                            header: t('columns.account'),
                            id: AccountExposureColumn.Account,
                            meta: { isRowHeader: true },
                        },
                        {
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
                    isSortable={false}
                    pageSize={null}
                    rowId={(row) => row.key}
                />
            )}
            {model.groups.length > 0 && (
                <DataTable
                    aria-label={t('exposure.groupsLabel')}
                    columns={[
                        {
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
                            cell: ({ row }) => <>{row.original.accounts}</>,
                            header: t('columns.accounts'),
                            id: CopyGroupExposureColumn.Accounts,
                        },
                        {
                            cell: ({ row }) => <>{row.original.maxDailyLoss}</>,
                            header: t('columns.maxDailyLoss'),
                            id: CopyGroupExposureColumn.MaximumDailyLoss,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            cell: ({ row }) => <>{row.original.totalCushion}</>,
                            header: t('exposure.combinedCushion'),
                            id: CopyGroupExposureColumn.CombinedCushion,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            cell: ({ row }) => (
                                <>{row.original.shareOfCushionAtRisk}</>
                            ),
                            header: t('columns.shareOfCushionAtRisk'),
                            id: CopyGroupExposureColumn.ShareOfCushionAtRisk,
                            meta: { align: DataTableAlign.End },
                        },
                    ]}
                    data={[...model.groups]}
                    isSortable={false}
                    pageSize={null}
                    rowId={(row) => row.key}
                />
            )}
        </OverviewPanel>
    );
});
