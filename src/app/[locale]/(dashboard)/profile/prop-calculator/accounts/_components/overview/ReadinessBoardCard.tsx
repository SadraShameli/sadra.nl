import { HandCoins } from 'lucide-react';
import { memo } from 'react';

import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { LeftOutAccounts } from './LeftOutAccounts';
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
    Requested = 'requested',
    WhatUnlocksIt = 'what-unlocks-it',
}

export const ReadinessBoardCard = memo(function ReadinessBoardCard({
    model,
}: {
    readonly model: ReadinessBoardCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    const liveNotes = [
        { accounts: model.liveAccounts, key: 'live' },
        { accounts: model.liveAccountsWithoutRules, key: 'liveRulesUnknown' },
    ] as const;
    const liveSentences = liveNotes.flatMap(({ accounts, key }) =>
        accounts.length === 0
            ? []
            : t(`boards.readiness.${key}`, {
                  accounts: accounts.join(', '),
                  count: accounts.length,
              }),
    );
    const liveNote =
        liveSentences.length === 0 ? null : liveSentences.join(' ');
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
                description={liveNote ?? notFundedText(t, model.notFundedCount)}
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
            {(isPending || model.rows.length > 0) && (
                <OverviewTable
                    columns={[
                        {
                            accessorFn: (row) => row.account,
                            header: t('columns.account'),
                            id: ReadinessBoardCardColumn.Account,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.sortValues.requested,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={row.original.unlock}
                                    text={row.original.requested}
                                />
                            ),
                            header: t('boards.readiness.requested'),
                            id: ReadinessBoardCardColumn.Requested,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.netAfterSplit,
                            cell: ({ row }) => (
                                <FigureText
                                    reason={row.original.unlock}
                                    text={row.original.netAfterSplit}
                                />
                            ),
                            header: t('boards.readiness.netAfterSplit'),
                            id: ReadinessBoardCardColumn.NetAfterSplit,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.unlock,
                            cell: ({ row }) => (
                                <>
                                    {row.original.unlock}
                                    {row.original.note !== null && (
                                        <span className="block text-xs text-muted-foreground">
                                            {row.original.note}
                                        </span>
                                    )}
                                </>
                            ),
                            header: t('boards.readiness.unlock'),
                            id: ReadinessBoardCardColumn.WhatUnlocksIt,
                            meta: { isLongText: false },
                        },
                        {
                            accessorFn: (row) => row.asOf,
                            cell: ({ row }) => format.date(row.original.asOf),
                            header: t('columns.asOf'),
                            id: ReadinessBoardCardColumn.AsOf,
                            meta: { kind: DataTableColumnKind.Date },
                        },
                    ]}
                    data={[...model.rows]}
                    initialSorting={[
                        { desc: true, id: ReadinessBoardCardColumn.Requested },
                    ]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {liveNote !== null && (
                <p className="text-xs text-muted-foreground">{liveNote}</p>
            )}
            <LeftOutAccounts accounts={model.unavailable} />
        </OverviewPanel>
    );
});

function notFundedText(
    t: OverviewText['t'],
    count: number,
): string | undefined {
    return count === 0 ? undefined : t('boards.readiness.notFunded', { count });
}
