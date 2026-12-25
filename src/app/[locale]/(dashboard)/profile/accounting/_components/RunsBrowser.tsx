'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { type SortingState } from '@tanstack/react-table';
import { History } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import {
    EmptyState,
    EmptyStatePanel,
    EmptyStateSize,
} from '~/components/ui/empty-state';
import { FilterSelect } from '~/components/ui/filter-select';
import { SkeletonText } from '~/components/ui/skeleton';
import {
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/index';
import {
    RUN_LIST_STATUSES,
    RUN_SORT_KEYS,
    type RunListStatus,
} from '~/lib/accounting/runs/types';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { INITIAL_RUN_LIST } from './runListInput';
import { type RunRow, useRunColumns } from './useRunColumns';
import { useSettledValue } from './useSettledValue';

const DEFAULT_SORTING: SortingState = [
    { desc: true, id: INITIAL_RUN_LIST.sortBy },
];

export function RunsBrowser() {
    const t = useTranslations('accounting.runs.browser');
    const statusText = useTranslations('accounting.labels.runStatus');
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const [offset, setOffset] = useState<number>(INITIAL_RUN_LIST.offset);
    const [pageSize, setPageSize] = useState<number>(INITIAL_RUN_LIST.limit);
    const [search, setSearch] = useState('');
    const counterpart = useSettledValue(search.trim());
    const [status, setStatus] = useState<RunListStatus | undefined>();
    const [target, setTarget] = useState<string | undefined>();
    const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
    const credentialsQ = useQuery(
        api.accounting.credentials.list.queryOptions(),
    );
    const sort = sorting[0];
    const runsQ = useQuery(
        api.accounting.runs.list.queryOptions(
            {
                accountingCredentialId: target,
                counterpart: counterpart === '' ? undefined : counterpart,
                limit: pageSize,
                offset,
                sortBy: RUN_SORT_KEYS.find((k) => k === sort?.id),
                sortDir: sort?.desc === false ? 'asc' : 'desc',
                status,
            },
            { placeholderData: keepPreviousData },
        ),
    );

    const hasFilters =
        status !== undefined || target !== undefined || counterpart !== '';
    const reset = () => {
        setStatus(undefined);
        setTarget(undefined);
        setSearch('');
        setOffset(0);
    };
    const sortBy = (next: SortingState) => {
        setSorting(next.length > 0 ? next : DEFAULT_SORTING);
        setOffset(0);
    };

    const labelByCredentialId = useMemo(
        () => new Map((credentialsQ.data ?? []).map((c) => [c.id, c.label])),
        [credentialsQ.data],
    );
    const targets = useMemo(
        () =>
            (credentialsQ.data ?? []).filter(
                (c) =>
                    CredentialRegistry.instance.get(c.kind)?.role ===
                    CredentialRole.Accounting,
            ),
        [credentialsQ.data],
    );
    const hasSeveralTargets = targets.length > 1;

    const rows = useMemo(() => runsQ.data?.items ?? [], [runsQ.data]);
    const isCollectionEmpty =
        !runsQ.isPending &&
        !runsQ.isPlaceholderData &&
        !hasFilters &&
        search === '' &&
        offset === 0 &&
        rows.length === 0;

    const runColumns = useRunColumns();
    const columns = useMemo<DataTableColumn<RunRow>[]>(
        () => [
            runColumns.createdAt,
            runColumns.status,
            runColumns.resultEur,
            runColumns.inEur,
            runColumns.outEur,
            runColumns.bookingsCount,
            runColumns.unknownsCount,
            runColumns.startDate,
            ...(hasSeveralTargets
                ? [
                      {
                          accessorKey: 'accountingCredentialId',
                          cell: ({ row }) => {
                              const id = row.original.accountingCredentialId;
                              return id === null ? (
                                  <MissingValue />
                              ) : (
                                  (labelByCredentialId.get(id) ?? (
                                      <SkeletonText />
                                  ))
                              );
                          },
                          header: t('target'),
                      } satisfies DataTableColumn<RunRow>,
                  ]
                : []),
        ],
        [hasSeveralTargets, labelByCredentialId, runColumns, t],
    );

    if (runsQ.error && runsQ.data === undefined)
        return (
            <EmptyStatePanel
                action={<RetryFailedLoads />}
                description={runsQ.error.message}
                title={t('fetchFailed')}
            />
        );
    if (isCollectionEmpty)
        return (
            <EmptyStatePanel
                action={
                    <Button asChild variant="outline">
                        <Link href={routes.accounting.index}>{t('start')}</Link>
                    </Button>
                }
                description={t('emptyDescription')}
                icon={History}
                title={t('emptyTitle')}
            />
        );
    return (
        <Card>
            <CardContent>
                <LoadNotice noun={loads('connections')} query={credentialsQ} />
                <StaleDataNotice queries={[runsQ]} subject="runs" />
                <DataTable
                    className={cn(
                        'transition-opacity',
                        runsQ.isPlaceholderData && 'opacity-60',
                    )}
                    columns={columns}
                    data={rows}
                    emptyState={
                        <EmptyState
                            size={EmptyStateSize.Compact}
                            title={t('noMatches')}
                        />
                    }
                    filterPlaceholder={t('search')}
                    hasExternalFilters={hasFilters}
                    headerActions={
                        <>
                            <FilterSelect
                                label={t('status')}
                                onValueChange={(value) => {
                                    setStatus(
                                        RUN_LIST_STATUSES.find(
                                            (s) => s === value,
                                        ),
                                    );
                                    setOffset(0);
                                }}
                                options={RUN_LIST_STATUSES.map((s) => ({
                                    label: statusText(s),
                                    value: s,
                                }))}
                                placeholder={t('allStatuses')}
                                value={status}
                            />
                            {hasSeveralTargets && (
                                <FilterSelect
                                    label={t('target')}
                                    onValueChange={(value) => {
                                        setTarget(value);
                                        setOffset(0);
                                    }}
                                    options={targets.map((c) => ({
                                        label: c.label,
                                        value: c.id,
                                    }))}
                                    placeholder={t('allTargets')}
                                    value={target}
                                />
                            )}
                        </>
                    }
                    initialColumnVisibility={{ startDate: false }}
                    initialSorting={DEFAULT_SORTING}
                    isLoading={runsQ.isPending}
                    onResetFilters={reset}
                    onSortingChange={sortBy}
                    rowId={(r) => r.id}
                    search={{
                        onChange: (value) => {
                            setSearch(value);
                            setOffset(0);
                        },
                        value: search,
                    }}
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
            </CardContent>
        </Card>
    );
}
