'use client';

import { useQuery } from '@tanstack/react-query';
import { ListChecks } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { z } from 'zod';

import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import {
    DATA_TABLE_PAGE_SIZE,
    DataTable,
    DataTableAlign,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { Skeleton } from '~/components/ui/skeleton';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import {
    MUTATION_TYPE_LABEL,
    MutationType,
} from '~/lib/accounting/providers/eboekhouden/enums';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { ActiveConnectionNote } from './ActiveConnectionNote';
import { NoConnectionState } from './NoConnectionState';
import { columnWhenAnyRow, labelledColumn } from './tableColumns';
import { useActiveCredentials } from './useActiveCredentials';

const ALL = '__all__';

export function MutationsBrowser() {
    type Mutation = RouterOutputs['accounting']['mutations']['list'][number];
    const { format, t } = useText('accounting.browsers.mutations');
    const kindText = useTranslations('accounting.labels.mutationKinds');
    const mutationTypeLabel = useCallback(
        (type: string): string => {
            const known = z.enum(MutationType).safeParse(type);
            return known.success
                ? kindText(MUTATION_TYPE_LABEL[known.data])
                : type;
        },
        [kindText],
    );
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const {
        accounting,
        connections,
        isError: isConnectionsFailed,
        isLoading: isCredentialsLoading,
    } = useActiveCredentials();
    const credentialId = accounting?.id ?? '';
    const [typeFilter, setTypeFilter] = useState<string>(ALL);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [offset, setOffset] = useState(0);

    const dateFrom = dateRange?.from ? localIsoDate(dateRange.from) : undefined;
    const dateTo = dateRange?.to
        ? localIsoDate(dateRange.to)
        : dateRange?.from
          ? localIsoDate(dateRange.from)
          : undefined;

    const mutationsQ = useQuery(
        api.accounting.mutations.list.queryOptions(
            {
                credentialId,
                dateFrom,
                dateTo,
                limit: DATA_TABLE_PAGE_SIZE,
                offset,
            },
            { enabled: !!credentialId },
        ),
    );
    const countQ = useQuery(
        api.accounting.mutations.count.queryOptions(
            { credentialId, dateFrom, dateTo },
            { enabled: !!credentialId },
        ),
    );
    const ledgersQ = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );

    const ledgerLabelById = useMemo(
        () =>
            new Map(
                (ledgersQ.data ?? []).map((ledger) => [
                    ledger.externalId,
                    `${ledger.code} ${ledger.description}`,
                ]),
            ),
        [ledgersQ.data],
    );
    const isLedgersPending = !!credentialId && ledgersQ.isPending;
    const ledgersErrorMessage =
        ledgersQ.data === undefined ? (ledgersQ.error?.message ?? null) : null;

    const allMutations = useMemo(
        () => mutationsQ.data ?? [],
        [mutationsQ.data],
    );
    const totalCount = countQ.data ?? undefined;
    const typeOptions = useMemo(
        () => [...new Set(allMutations.map((m) => m.type))],
        [allMutations],
    );
    const rows = useMemo(() => {
        return typeFilter === ALL
            ? allMutations
            : allMutations.filter((m) => m.type === typeFilter);
    }, [allMutations, typeFilter]);

    const hasFilters = typeFilter !== ALL || Boolean(dateRange?.from);
    const isLoading =
        isCredentialsLoading || (!!credentialId && mutationsQ.isPending);
    const isCollectionEmpty =
        !isLoading && !hasFilters && offset === 0 && allMutations.length === 0;
    const reset = () => {
        setTypeFilter(ALL);
        setDateRange(undefined);
        setOffset(0);
    };

    const columns = useMemo<DataTableColumn<Mutation>[]>(
        () => [
            {
                accessorKey: 'externalId',
                cell: ({ row }) => (
                    <span className="font-mono text-xs text-muted-foreground">
                        {row.original.externalId}
                    </span>
                ),
                header: t('id'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'date',
                cell: ({ row }) => (
                    <span className="font-mono text-xs">
                        {format.date(row.original.date)}
                    </span>
                ),
                enableSorting: true,
                header: t('date'),
            },
            labelledColumn<Mutation>({
                cell: ({ row }) => (
                    <Badge>{mutationTypeLabel(row.original.type)}</Badge>
                ),
                codeOf: (row) => row.type,
                collator: format.collator,
                header: t('type'),
                id: 'type',
                labelOf: mutationTypeLabel,
            }),
            {
                accessorFn: (r) => ledgerLabelById.get(r.ledgerId) ?? '',
                cell: ({ row }) => {
                    if (isLedgersPending) {
                        return <Skeleton className="h-4 w-32" />;
                    }
                    if (ledgersErrorMessage !== null) {
                        return (
                            <MissingValue
                                reason={t('ledgersUnavailable', {
                                    ledgerId: row.original.ledgerId,
                                    reason: ledgersErrorMessage,
                                })}
                            />
                        );
                    }
                    const label = ledgerLabelById.get(row.original.ledgerId);
                    return label === undefined ? (
                        <MissingValue
                            reason={t('ledgerUnknown', {
                                ledgerId: row.original.ledgerId,
                            })}
                        />
                    ) : (
                        <span className="text-xs">{label}</span>
                    );
                },
                header: t('ledger'),
                id: 'ledger',
            },
            ...columnWhenAnyRow<Mutation>(
                allMutations,
                (m) => m.amount !== null,
                {
                    accessorKey: 'amount',
                    cell: ({ row }) =>
                        row.original.amount === null ? (
                            <MissingValue />
                        ) : (
                            <span className="font-mono text-xs">
                                {format.euros(row.original.amount)}
                            </span>
                        ),
                    enableSorting: true,
                    header: t('amount'),
                    meta: { align: DataTableAlign.End },
                },
            ),
            ...columnWhenAnyRow<Mutation>(
                allMutations,
                (m) => m.description !== null,
                {
                    accessorKey: 'description',
                    cell: ({ row }) =>
                        row.original.description ?? <MissingValue />,
                    header: t('description'),
                },
            ),
            ...columnWhenAnyRow<Mutation>(
                allMutations,
                (m) => m.paymentReference !== null,
                {
                    accessorKey: 'paymentReference',
                    cell: ({ row }) =>
                        row.original.paymentReference === null ? (
                            <MissingValue />
                        ) : (
                            <span className="font-mono text-xs text-muted-foreground">
                                {row.original.paymentReference}
                            </span>
                        ),
                    header: t('reference'),
                },
            ),
        ],
        [
            allMutations,
            format,
            isLedgersPending,
            ledgerLabelById,
            ledgersErrorMessage,
            mutationTypeLabel,
            t,
        ],
    );

    return (
        <ToolPanel
            description={
                isConnectionsFailed ? undefined : (
                    <ActiveConnectionNote
                        credential={accounting}
                        role={CredentialRole.Accounting}
                    />
                )
            }
            title={t('title')}
        >
            <LoadNotice noun={loads('connections')} query={connections} />
            <StaleDataNotice queries={[mutationsQ]} subject="mutations" />
            {mutationsQ.error && mutationsQ.data === undefined ? (
                <EmptyState
                    action={<RetryFailedLoads />}
                    description={mutationsQ.error.message}
                    title={t('fetchFailed')}
                />
            ) : isLoading || credentialId ? (
                isCollectionEmpty ? (
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={ListChecks}
                        title={t('emptyTitle')}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={rows}
                        emptyState={
                            <EmptyState
                                description={t('noMatches')}
                                icon={ListChecks}
                                title={t('noMatchesTitle')}
                            />
                        }
                        filterPlaceholder={t('search')}
                        hasExternalFilters={hasFilters}
                        headerActions={
                            <div className="flex flex-wrap items-center gap-2">
                                <FilterSelect
                                    label={t('type')}
                                    onValueChange={(v) => {
                                        setTypeFilter(v ?? ALL);
                                        setOffset(0);
                                    }}
                                    options={typeOptions.map((code) => ({
                                        label: mutationTypeLabel(code),
                                        value: code,
                                    }))}
                                    placeholder={t('allTypes')}
                                    value={
                                        typeFilter === ALL
                                            ? undefined
                                            : typeFilter
                                    }
                                />
                                <FilterDateRange
                                    align="end"
                                    label={t('dateFilter')}
                                    onChange={(r) => {
                                        setDateRange(r);
                                        setOffset(0);
                                    }}
                                    placeholder={t('anyDate')}
                                    value={dateRange}
                                />
                            </div>
                        }
                        initialSorting={[{ desc: true, id: 'date' }]}
                        isLoading={isLoading}
                        onResetFilters={reset}
                        rowId={(r) => r.externalId}
                        serverPagination={{
                            hasNextPage:
                                totalCount === undefined
                                    ? allMutations.length ===
                                      DATA_TABLE_PAGE_SIZE
                                    : offset + allMutations.length < totalCount,
                            isPending: mutationsQ.isPending,
                            onPageIndexChange: (pageIndex) =>
                                setOffset(pageIndex * DATA_TABLE_PAGE_SIZE),
                            pageIndex: offset / DATA_TABLE_PAGE_SIZE,
                            pageSize: DATA_TABLE_PAGE_SIZE,
                            totalCount:
                                typeFilter === ALL ? totalCount : undefined,
                        }}
                        showFilter
                    />
                )
            ) : (
                !isConnectionsFailed && (
                    <NoConnectionState role={CredentialRole.Accounting} />
                )
            )}
        </ToolPanel>
    );
}
