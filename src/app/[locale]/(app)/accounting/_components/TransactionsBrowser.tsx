'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeftRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';

import type {
    RawTransaction,
    TransactionMatch,
} from '~/lib/accounting/core/types';

import { LoadNotice } from '~/components/LoadedContent';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    hasActiveTableFilter,
} from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import { useTRPC } from '~/trpc/react';

import { ActiveConnectionNote } from './ActiveConnectionNote';
import {
    DirectionBadge,
    useDirectionLabel,
    useDirectionOptions,
} from './DirectionBadge';
import { NoConnectionState } from './NoConnectionState';
import { columnWhenAnyRow, labelledColumn } from './tableColumns';
import { useActiveCredentials } from './useActiveCredentials';

const MATCHED = '__matched__';
const UNKNOWN = '__unknown__';
const LOOKBACK_DAYS = 90;

const defaultRange = (): DateRange => {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - LOOKBACK_DAYS);
    return { from, to };
};

export function TransactionsBrowser() {
    type TxnRow = RawTransaction & { match: null | TransactionMatch };
    const { format, t } = useText('accounting.browsers.transactions');
    const directionOptions = useDirectionOptions();
    const directionLabel = useDirectionLabel();
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const {
        accounting,
        connections,
        isError: isConnectionsFailed,
        isLoading: isCredentialsLoading,
        source,
    } = useActiveCredentials();
    const credentialId = source?.id ?? '';
    const accountingCredentialId = accounting?.id ?? '';
    const [initialDateRange] = useState<DateRange>(defaultRange);
    const [dateRange, setDateRange] = useState<DateRange | undefined>(
        initialDateRange,
    );

    const range = useMemo(() => {
        return dateRange?.from
            ? {
                  from: localIsoDate(dateRange.from),
                  to: localIsoDate(dateRange.to ?? new Date()),
              }
            : null;
    }, [dateRange]);

    const txnsQ = useQuery(
        api.accounting.transactions.list.queryOptions(
            {
                accountingCredentialId: accountingCredentialId || undefined,
                credentialId,
                from: range?.from ?? '',
                to: range?.to ?? '',
            },
            { enabled: !!credentialId && !!range },
        ),
    );

    const rows = useMemo(() => txnsQ.data ?? [], [txnsQ.data]);
    const isLoading =
        isCredentialsLoading || (!!credentialId && txnsQ.isPending);
    const hasExternalFilters = dateRange !== initialDateRange;

    const columns = useMemo<DataTableColumn<TxnRow>[]>(
        () => [
            {
                accessorKey: 'txnId',
                cell: ({ row }) => (
                    <span className="font-mono text-xs text-muted-foreground">
                        {row.original.txnId}
                    </span>
                ),
                header: t('id'),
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
            labelledColumn<TxnRow>({
                cell: ({ row }) => (
                    <DirectionBadge direction={row.original.direction} />
                ),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('directionColumn'),
                id: 'direction',
                labelOf: directionLabel,
            }),
            {
                accessorKey: 'merchant',
                cell: ({ row }) => (
                    <Badge className="w-fit">{row.original.merchant}</Badge>
                ),
                header: t('merchant'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'sourceAmount',
                cell: ({ row }) => (
                    <span className="font-mono text-xs">
                        {format.amount(
                            row.original.sourceAmount,
                            row.original.sourceCurrency,
                        )}
                    </span>
                ),
                header: t('amount'),
                meta: { align: DataTableAlign.End },
            },
            ...columnWhenAnyRow<TxnRow>(rows, (r) => r.sourceFee !== 0, {
                accessorKey: 'sourceFee',
                cell: ({ row }) => (
                    <span className="font-mono text-xs text-muted-foreground">
                        {format.amount(
                            row.original.sourceFee,
                            row.original.sourceFeeCurrency ??
                                row.original.sourceCurrency,
                        )}
                    </span>
                ),
                header: t('fee'),
                meta: { align: DataTableAlign.End },
            }),
            {
                accessorFn: (row) => row.match?.display ?? t('unknown'),
                cell: ({ row }) => {
                    const match = row.original.match;
                    return match ? (
                        <div className="flex flex-col items-start gap-0.5">
                            <Badge>{match.display}</Badge>
                            <span className="font-mono text-xs text-muted-foreground">
                                {match.ledgerLabel}
                            </span>
                        </div>
                    ) : (
                        <Badge>{t('unknown')}</Badge>
                    );
                },
                filterFn: (row, _columnId, filterValue: string) => {
                    const match = row.original.match;
                    return filterValue === MATCHED
                        ? match !== null
                        : filterValue !== UNKNOWN || match === null;
                },
                header: t('match'),
                id: 'match',
            },
        ],
        [directionLabel, format, rows, t],
    );

    return (
        <ToolPanel
            description={
                isConnectionsFailed ? undefined : (
                    <span className="inline-flex flex-wrap gap-x-4">
                        <ActiveConnectionNote
                            credential={source}
                            role={CredentialRole.Transactions}
                        />
                        <ActiveConnectionNote
                            credential={accounting}
                            role={CredentialRole.Accounting}
                        />
                    </span>
                )
            }
            title={t('title')}
        >
            <LoadNotice noun={loads('connections')} query={connections} />
            <StaleDataNotice queries={[txnsQ]} subject="transactions" />
            {txnsQ.error && txnsQ.data === undefined ? (
                <EmptyState
                    action={<RetryFailedLoads />}
                    description={txnsQ.error.message}
                    title={t('fetchFailed')}
                />
            ) : isLoading || credentialId ? (
                <DataTable
                    columns={columns}
                    data={rows}
                    emptyState={(table) =>
                        hasExternalFilters || hasActiveTableFilter(table) ? (
                            <EmptyState
                                description={t('noMatches')}
                                icon={ArrowLeftRight}
                                title={t('noMatchesTitle')}
                            />
                        ) : (
                            <EmptyState
                                description={t('emptyDescription', {
                                    days: String(LOOKBACK_DAYS),
                                })}
                                icon={ArrowLeftRight}
                                title={t('emptyTitle')}
                            />
                        )
                    }
                    filterPlaceholder={t('search')}
                    hasExternalFilters={hasExternalFilters}
                    headerActions={(table) => (
                        <div className="flex flex-wrap items-center gap-2">
                            <FilterSelect
                                label={t('direction')}
                                onValueChange={(v) =>
                                    table
                                        .getColumn('direction')
                                        ?.setFilterValue(v)
                                }
                                options={directionOptions}
                                placeholder={t('allDirections')}
                                value={
                                    table
                                        .getColumn('direction')
                                        ?.getFilterValue() as string | undefined
                                }
                            />
                            <FilterSelect
                                label={t('match')}
                                onValueChange={(v) =>
                                    table.getColumn('match')?.setFilterValue(v)
                                }
                                options={[
                                    { label: t('matched'), value: MATCHED },
                                    { label: t('unknown'), value: UNKNOWN },
                                ]}
                                placeholder={t('allMatches')}
                                value={
                                    table
                                        .getColumn('match')
                                        ?.getFilterValue() as string | undefined
                                }
                            />
                            <FilterDateRange
                                align="end"
                                label={t('dateFilter')}
                                onChange={setDateRange}
                                placeholder={t('anyDate')}
                                value={dateRange}
                            />
                        </div>
                    )}
                    initialSorting={[{ desc: true, id: 'date' }]}
                    isLoading={isLoading}
                    onResetFilters={() => setDateRange(initialDateRange)}
                    rowId={(r) => r.txnId}
                    showFilter
                />
            ) : (
                !isConnectionsFailed && (
                    <NoConnectionState role={CredentialRole.Transactions} />
                )
            )}
        </ToolPanel>
    );
}
