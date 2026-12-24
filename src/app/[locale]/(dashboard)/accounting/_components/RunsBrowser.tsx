'use client';

import { useQuery } from '@tanstack/react-query';
import { type SortingState } from '@tanstack/react-table';
import { ChevronRight, History } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';

import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { linkRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStatePanel } from '~/components/ui/empty-state';
import { FilterSelect } from '~/components/ui/filter-select';
import { Skeleton } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import {
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/index';
import {
    RUN_SORT_KEYS,
    RUN_STATUSES,
    type RunStatus,
} from '~/lib/accounting/runs/types';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { INITIAL_RUN_LIST } from './runListInput';
import { RunStatusBadge } from './RunStatusBadge';
import { labelledColumn } from './tableColumns';

const ALL = '__all__';
const DEFAULT_SORTING: SortingState = [
    { desc: true, id: INITIAL_RUN_LIST.sortBy },
];

export function RunsBrowser() {
    const { format, t } = useText('accounting.runs.browser');
    const statusText = useTranslations('accounting.labels.runStatus');
    const statusLabel = useCallback(
        (value: string) => {
            const status = RUN_STATUSES.find(
                (candidate) => candidate === value,
            );
            return status === undefined ? value : statusText(status);
        },
        [statusText],
    );
    const loads = useTranslations('accounting.labels.loads');
    const formatDateTime = useDisplayDateTime();
    type RunRow = RouterOutputs['accounting']['runs']['list']['items'][number];
    const api = useTRPC();
    const [offset, setOffset] = useState<number>(INITIAL_RUN_LIST.offset);
    const [pageSize, setPageSize] = useState<number>(INITIAL_RUN_LIST.limit);
    const [statusFilter, setStatusFilter] = useState<RunStatus | typeof ALL>(
        ALL,
    );
    const [targetFilter, setTargetFilter] = useState<string>(ALL);
    const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
    const credentialsQ = useQuery(
        api.accounting.credentials.list.queryOptions(),
    );
    const sort = sorting[0];
    const runsQ = useQuery(
        api.accounting.runs.list.queryOptions({
            accountingCredentialId:
                targetFilter === ALL ? undefined : targetFilter,
            limit: pageSize,
            offset,
            sortBy: RUN_SORT_KEYS.find((k) => k === sort?.id),
            sortDir: sort?.desc === false ? 'asc' : 'desc',
            status: statusFilter === ALL ? undefined : statusFilter,
        }),
    );

    const hasFilters = statusFilter !== ALL || targetFilter !== ALL;
    const reset = () => {
        setStatusFilter(ALL);
        setTargetFilter(ALL);
        setOffset(0);
    };
    const sortBy = (next: SortingState) => {
        setSorting(next.length > 0 ? next : DEFAULT_SORTING);
        setOffset(0);
    };

    const labelByCredentialId = useMemo(() => {
        const map = new Map<string, string>();
        const credentials = credentialsQ.data ?? [];
        for (const c of credentials) map.set(c.id, c.label);
        return map;
    }, [credentialsQ.data]);

    const targets = useMemo(
        () =>
            (credentialsQ.data ?? []).filter(
                (c) =>
                    CredentialRegistry.instance.get(c.kind)?.role ===
                    CredentialRole.Accounting,
            ),
        [credentialsQ.data],
    );

    const rows = useMemo(() => runsQ.data?.items ?? [], [runsQ.data]);
    const isCollectionEmpty =
        !runsQ.isPending && !hasFilters && offset === 0 && rows.length === 0;
    const isTargetPending = credentialsQ.isPending;

    const columns = useMemo<DataTableColumn<RunRow>[]>(
        () => [
            {
                accessorKey: 'createdAt',
                cell: ({ row }) => (
                    <Link
                        className="text-foreground tabular-nums hover:underline"
                        href={routes.accounting.run(row.original.id)}
                        prefetch
                    >
                        {formatDateTime(row.original.createdAt)}
                    </Link>
                ),
                header: t('created'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'startDate',
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {t('since', {
                            date: format.date(row.original.startDate),
                        })}
                    </span>
                ),
                header: t('startDate'),
            },
            labelledColumn<RunRow>({
                cell: ({ row }) => (
                    <RunStatusBadge
                        isInterrupted={row.original.isInterrupted}
                        status={row.original.status}
                    />
                ),
                codeOf: (row) => row.status,
                collator: format.collator,
                header: t('status'),
                id: 'status',
                labelOf: statusLabel,
            }),
            {
                accessorFn: (r) =>
                    r.accountingCredentialId
                        ? (labelByCredentialId.get(r.accountingCredentialId) ??
                          r.accountingCredentialId)
                        : '',
                cell: ({ row }) => {
                    const id = row.original.accountingCredentialId;
                    if (id === null) return <MissingValue />;
                    return isTargetPending ? (
                        <Skeleton className="h-4 w-24" />
                    ) : (
                        <span className="text-muted-foreground">
                            {labelByCredentialId.get(id) ?? id}
                        </span>
                    );
                },
                enableSorting: false,
                header: t('target'),
                id: 'accountingCredentialId',
            },
            {
                accessorFn: (r) => r.summary?.bookingsCount,
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {row.original.summary?.bookingsCount ?? (
                            <MissingValue reason={t('unreadableTotals')} />
                        )}
                    </span>
                ),
                header: t('bookings'),
                id: 'bookingsCount',
                meta: { align: DataTableAlign.End },
            },
            {
                accessorFn: (r) => r.summary?.totalEur,
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {row.original.summary === null ? (
                            <MissingValue reason={t('unreadableTotals')} />
                        ) : (
                            format.euros(row.original.summary.totalEur)
                        )}
                    </span>
                ),
                header: t('total'),
                id: 'totalEur',
                meta: { align: DataTableAlign.End },
            },
            {
                accessorFn: (r) => r.summary?.unknownsCount,
                cell: ({ row }) => (
                    <span className="tabular-nums">
                        {row.original.summary?.unknownsCount ?? (
                            <MissingValue reason={t('unreadableTotals')} />
                        )}
                    </span>
                ),
                header: t('unknowns'),
                id: 'unknownsCount',
                meta: { align: DataTableAlign.End },
            },
            rowActionsColumn<RunRow>({
                actionsOf: (run) => [
                    linkRowAction({
                        href: routes.accounting.run(run.id),
                        icon: ChevronRight,
                        label: t('open'),
                    }),
                ],
                labelOf: (run) =>
                    t('row', { date: formatDateTime(run.createdAt) }),
            }),
        ],
        [
            format,
            formatDateTime,
            isTargetPending,
            labelByCredentialId,
            statusLabel,
            t,
        ],
    );

    if (isCollectionEmpty && !runsQ.isError)
        return (
            <>
                <LoadNotice noun={loads('connections')} query={credentialsQ} />
                <EmptyStatePanel
                    action={
                        <Button asChild variant="outline">
                            <Link href={routes.accounting.index}>
                                {t('start')}
                            </Link>
                        </Button>
                    }
                    description={t('emptyDescription')}
                    icon={History}
                    title={t('emptyTitle')}
                />
            </>
        );

    return (
        <ToolPanel title={t('title')}>
            <LoadNotice noun={loads('connections')} query={credentialsQ} />
            <StaleDataNotice queries={[runsQ]} subject="runs" />
            {runsQ.error && runsQ.data === undefined ? (
                <EmptyState
                    action={<RetryFailedLoads />}
                    description={runsQ.error.message}
                    title={t('fetchFailed')}
                />
            ) : (
                <DataTable
                    columns={columns}
                    data={rows}
                    emptyState={
                        <EmptyState
                            description={t('noMatches')}
                            icon={History}
                            title={t('noMatchesTitle')}
                        />
                    }
                    hasExternalFilters={hasFilters}
                    headerActions={
                        <>
                            <FilterSelect
                                label={t('status')}
                                onValueChange={(v) => {
                                    setStatusFilter(
                                        RUN_STATUSES.find((s) => s === v) ??
                                            ALL,
                                    );
                                    setOffset(0);
                                }}
                                options={RUN_STATUSES.map((s) => ({
                                    label: statusText(s),
                                    value: s,
                                }))}
                                placeholder={t('allStatuses')}
                                value={
                                    statusFilter === ALL
                                        ? undefined
                                        : statusFilter
                                }
                            />
                            <FilterSelect
                                label={t('target')}
                                onValueChange={(v) => {
                                    setTargetFilter(v ?? ALL);
                                    setOffset(0);
                                }}
                                options={targets.map((c) => ({
                                    label: c.label,
                                    value: c.id,
                                }))}
                                placeholder={t('allTargets')}
                                value={
                                    targetFilter === ALL
                                        ? undefined
                                        : targetFilter
                                }
                            />
                        </>
                    }
                    initialSorting={DEFAULT_SORTING}
                    isLoading={runsQ.isPending}
                    onResetFilters={reset}
                    onSortingChange={sortBy}
                    rowId={(r) => r.id}
                    serverPagination={{
                        hasNextPage:
                            offset + rows.length <
                            (runsQ.data?.totalCount ?? 0),
                        isPending: runsQ.isPending,
                        onPageIndexChange: (pageIndex) =>
                            setOffset(pageIndex * pageSize),
                        onPageSizeChange: (size) => {
                            setPageSize(size);
                            setOffset(0);
                        },
                        pageIndex: offset / pageSize,
                        pageSize,
                        totalCount: runsQ.data?.totalCount,
                    }}
                />
            )}
        </ToolPanel>
    );
}
