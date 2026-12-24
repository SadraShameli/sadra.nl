import { HandCoins } from 'lucide-react';
import { memo } from 'react';

import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import {
    isAwaitingOnlySnapshots,
    type ReadinessBoardCardModel,
} from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum ReadinessBoardCardColumn {
    Account = 'account',
    AsOf = 'as-of',
    NetAfterSplit = 'net-after-split',
    RuleCappedWithdrawableAtTheRequest = 'rule-capped-withdrawable-at-the-request',
    Status = 'status',
    WhatUnlocksIt = 'what-unlocks-it',
}

interface ReadinessDisplayRow extends ReadinessRow {
    readonly reason: null | string;
}

type ReadinessRow = ReadinessBoardCardModel['rows'][number];

export const ReadinessBoardCard = memo(function ReadinessBoardCard({
    model,
}: {
    readonly model: ReadinessBoardCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    if (
        !isPending &&
        model.rows.length === 0 &&
        isAwaitingOnlySnapshots(model.unavailable)
    ) {
        return (
            <OverviewEmptyPanel
                action={
                    model.unavailable.length > 0 ? (
                        <EnterBalancesButton />
                    ) : undefined
                }
                description={notFundedText(t, model.notFundedCount)}
                icon={HandCoins}
                section={OverviewSectionId.ReadinessBoard}
                title={t(
                    model.unavailable.length > 0
                        ? 'boards.readiness.enterBalancesTitle'
                        : 'boards.readiness.emptyTitle',
                )}
            />
        );
    }
    const rows: readonly ReadinessDisplayRow[] = [
        ...model.rows.map((row) => ({ ...row, reason: null })),
        ...model.unavailable.map((row) => ({
            account: row.account,
            asOf: '',
            key: row.key,
            netAfterSplit: format.notApplicable,
            note: null,
            reason: sentenceOf(row.reason),
            requested: format.notApplicable,
            sortValues: { netAfterSplit: null, requested: null },
            status: format.notApplicable,
            unlock: format.notApplicable,
        })),
    ];
    const notFunded = notFundedText(t, model.notFundedCount);
    return (
        <OverviewPanel
            info={
                notFunded === undefined ? (
                    model.disclosure
                ) : (
                    <>
                        <p>{model.disclosure}</p>
                        <p>{notFunded}</p>
                    </>
                )
            }
            section={OverviewSectionId.ReadinessBoard}
        >
            <OverviewTable
                columns={[
                    {
                        accessorFn: (row) => row.account,
                        cell: ({ row }) => <>{row.original.account}</>,
                        header: t('columns.account'),
                        id: ReadinessBoardCardColumn.Account,
                        meta: { isRowHeader: true },
                    },
                    {
                        accessorFn: (row) =>
                            row.reason === null ? row.status : null,
                        cell: ({ row }) => (
                            <FigureText
                                reason={row.original.reason ?? undefined}
                                text={row.original.status}
                            />
                        ),
                        header: t('boards.readiness.status'),
                        id: ReadinessBoardCardColumn.Status,
                    },
                    {
                        accessorFn: (row) => row.sortValues.requested,
                        cell: ({ row }) => (
                            <FigureText
                                reason={row.original.reason ?? undefined}
                                text={row.original.requested}
                            />
                        ),
                        header: t('boards.readiness.requested'),
                        id: ReadinessBoardCardColumn.RuleCappedWithdrawableAtTheRequest,
                        meta: { align: DataTableAlign.End },
                    },
                    {
                        accessorFn: (row) => row.sortValues.netAfterSplit,
                        cell: ({ row }) => (
                            <FigureText
                                reason={row.original.reason ?? undefined}
                                text={row.original.netAfterSplit}
                            />
                        ),
                        header: t('boards.readiness.netAfterSplit'),
                        id: ReadinessBoardCardColumn.NetAfterSplit,
                        meta: { align: DataTableAlign.End },
                    },
                    {
                        accessorFn: (row) =>
                            row.reason === null ? row.unlock : null,
                        cell: ({ row }) => (
                            <>
                                <FigureText
                                    reason={row.original.reason ?? undefined}
                                    text={row.original.unlock}
                                />
                                {row.original.note !== null && (
                                    <span className="block text-xs text-muted-foreground">
                                        {row.original.note}
                                    </span>
                                )}
                            </>
                        ),
                        header: t('boards.readiness.unlock'),
                        id: ReadinessBoardCardColumn.WhatUnlocksIt,
                    },
                    {
                        accessorFn: (row) =>
                            row.asOf === '' ? null : row.asOf,
                        cell: ({ row }) =>
                            row.original.asOf === ''
                                ? null
                                : format.date(row.original.asOf),
                        header: t('columns.asOf'),
                        id: ReadinessBoardCardColumn.AsOf,
                    },
                ]}
                data={[...rows]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
        </OverviewPanel>
    );
});

function notFundedText(
    t: OverviewText['t'],
    count: number,
): string | undefined {
    return count === 0 ? undefined : t('boards.readiness.notFunded', { count });
}
