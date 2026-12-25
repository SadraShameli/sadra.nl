'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChartLine } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { SegmentedSwitch } from '~/components/dashboard';
import { MissingValue } from '~/components/MissingValue';
import { NearViewport } from '~/components/NearViewport';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { usdCentsText } from '~/lib/prop-accounts';
import { useTRPC } from '~/trpc/react';

import { type BalanceRow } from './balanceForm';
import { type BalancePoint } from './balancePoints';
import {
    AddRecordButton,
    DetailSection,
    isListPending,
    type ListQuery,
    ListQueryStatus,
} from './DetailParts';

const BalanceChart = dynamic(
    async () => {
        const chart = await import('./BalanceChart');
        return chart.BalanceChart;
    },
    { loading: () => <ChartSkeleton size={ChartSize.Compact} /> },
);

enum BalanceColumn {
    AsOf = 'as-of',
    Balance = 'balance',
    HighestEndOfDay = 'highest-end-of-day',
    TradingDays = 'trading-days',
}

enum ChartPeriod {
    All = 'all',
    Stage = 'stage',
}

const NEWEST_FIRST = [{ desc: true, id: BalanceColumn.AsOf }];

export function BalancesSection({
    canRecord,
    onAdd,
    onEdit,
    onFailure,
    performance,
    points,
    query,
}: {
    readonly canRecord: boolean;
    readonly onAdd: () => void;
    readonly onEdit: (row: BalanceRow) => void;
    readonly onFailure: (error: unknown) => void;
    readonly performance?: string | undefined;
    readonly points: readonly BalancePoint[];
    readonly query: ListQuery<BalanceRow>;
}) {
    const { t } = useText('propAccountDetail');
    const rows = query.data;
    const isPending = isListPending(query);
    return (
        <DetailSection
            actions={
                canRecord && (
                    <AddRecordButton
                        isDisabled={query.error !== null}
                        label={t('state.snapshotForm.add')}
                        onAdd={onAdd}
                    />
                )
            }
            description={performance}
            id="snapshots"
            title={t('state.section.snapshots')}
        >
            <ListQueryStatus query={query} subject="balances" />
            {isPending && <ChartSkeleton size={ChartSize.Compact} />}
            {rows?.length === 0 && (
                <ChartEmpty
                    icon={ChartLine}
                    size={ChartSize.Compact}
                    title={t('state.history.empty')}
                />
            )}
            {rows !== undefined && rows.length > 0 && (
                <PeriodChart points={points} />
            )}
            {(isPending || (rows !== undefined && rows.length > 0)) && (
                <BalancesTable
                    canRecord={canRecord}
                    isPending={isPending}
                    onEdit={onEdit}
                    onFailure={onFailure}
                    rows={rows ?? []}
                />
            )}
        </DetailSection>
    );
}

function BalancesTable({
    canRecord,
    isPending,
    onEdit,
    onFailure,
    rows,
}: {
    readonly canRecord: boolean;
    readonly isPending: boolean;
    readonly onEdit: (row: BalanceRow) => void;
    readonly onFailure: (error: unknown) => void;
    readonly rows: readonly BalanceRow[];
}) {
    const { format, t } = useText('propAccountDetail');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.propAccounts.snapshot.remove.mutationOptions({
            onError: onFailure,
            onSuccess: () => {
                toast.success(t('state.history.deleted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const optional: DataTableColumn<BalanceRow>[] = [
        {
            accessorFn: (row) => row.highestEodBalanceCents,
            cell: ({ row: { original: row } }) =>
                row.highestEodBalanceCents === null ? (
                    <MissingValue />
                ) : (
                    usdCentsText(format, row.highestEodBalanceCents)
                ),
            header: t('state.history.highestEod'),
            id: BalanceColumn.HighestEndOfDay,
            meta: {
                cardPriority: DataTableCardPriority.Detail,
                kind: DataTableColumnKind.Number,
            },
        },
        {
            accessorFn: (row) => row.tradingDays,
            cell: ({ row: { original: row } }) =>
                row.tradingDays ?? <MissingValue />,
            header: t('state.history.tradingDays'),
            id: BalanceColumn.TradingDays,
            meta: {
                cardPriority: DataTableCardPriority.Detail,
                kind: DataTableColumnKind.Number,
            },
        },
    ];
    const filled = {
        [BalanceColumn.HighestEndOfDay]: rows.some(
            (row) => row.highestEodBalanceCents !== null,
        ),
        [BalanceColumn.TradingDays]: rows.some(
            (row) => row.tradingDays !== null,
        ),
    };
    return (
        <DataTable
            columns={[
                {
                    accessorFn: (row) => row.asOf,
                    cell: ({ row: { original: row } }) => format.date(row.asOf),
                    header: t('state.history.asOf'),
                    id: BalanceColumn.AsOf,
                    meta: { isRowHeader: true, kind: DataTableColumnKind.Date },
                },
                {
                    accessorFn: (row) => row.balanceCents,
                    cell: ({ row: { original: row } }) =>
                        usdCentsText(format, row.balanceCents),
                    header: t('state.history.balance'),
                    id: BalanceColumn.Balance,
                    meta: {
                        cardPriority: DataTableCardPriority.Main,
                        kind: DataTableColumnKind.Number,
                    },
                },
                ...optional.filter(
                    ({ id }) =>
                        isPending ||
                        filled[
                            id === BalanceColumn.TradingDays
                                ? BalanceColumn.TradingDays
                                : BalanceColumn.HighestEndOfDay
                        ],
                ),
                rowActionsColumn<BalanceRow>({
                    actionsOf: (row) => [
                        ...(canRecord
                            ? [
                                  editRowAction(() => {
                                      onEdit(row);
                                  }),
                              ]
                            : []),
                        deleteRowAction({
                            description: t('state.history.deleteDescription'),
                            onDelete: () => {
                                remove.mutate({ id: row.id });
                            },
                            title: t('state.history.deleteTitle', {
                                amount: usdCentsText(format, row.balanceCents),
                                date: format.date(row.asOf),
                            }),
                        }),
                    ],
                    isPendingOf: (row) =>
                        remove.isPending && remove.variables.id === row.id,
                    labelOf: (row) =>
                        t('state.history.row', {
                            date: format.date(row.asOf),
                        }),
                }),
            ]}
            data={[...rows]}
            initialSorting={NEWEST_FIRST}
            isLoading={isPending}
            rowId={(row) => row.id}
            searchSubject={DataTableSubject.Balances}
        />
    );
}

function PeriodChart({ points }: { readonly points: readonly BalancePoint[] }) {
    const { t } = useText('propAccountDetail');
    const [period, setPeriod] = useState(ChartPeriod.Stage);
    const ofStage = useMemo(
        () => points.filter((point) => point.isInStage),
        [points],
    );
    const hasChoice = ofStage.length > 0 && ofStage.length < points.length;
    const shown = hasChoice && period === ChartPeriod.Stage ? ofStage : points;
    return (
        <>
            {hasChoice && (
                <SegmentedSwitch
                    label={t('state.history.period.label')}
                    onValueChange={setPeriod}
                    options={[
                        {
                            label: t('state.history.period.stage'),
                            value: ChartPeriod.Stage,
                        },
                        {
                            label: t('state.history.period.all'),
                            value: ChartPeriod.All,
                        },
                    ]}
                    value={period}
                />
            )}
            <NearViewport
                fallback={<ChartSkeleton size={ChartSize.Compact} />}
                margin={240}
            >
                <BalanceChart points={shown} />
            </NearViewport>
        </>
    );
}
