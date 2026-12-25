'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, CalendarIcon } from 'lucide-react';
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
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    hasActiveTableFilter,
} from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { FILTER_CONTROL_CLASS } from '~/components/ui/filter-control';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { SkeletonText } from '~/components/ui/skeleton';
import { useToday } from '~/components/useToday';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { ActiveConnectionNote } from './ActiveConnectionNote';
import {
    directedAmount,
    DirectionBadge,
    useDirectionLabel,
    useDirectionOptions,
} from './DirectionBadge';
import { NoConnectionPanel } from './NoConnectionPanel';
import { columnWhenAnyRow, labelledColumn } from './tableColumns';
import { useActiveCredentials } from './useActiveCredentials';

const MATCHED = '__matched__';
const UNKNOWN = '__unknown__';
const LOOKBACK_DAYS = 90;

const lookbackUntil = (to: Date): DateRange => {
    const from = new Date(to);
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
    const today = useToday();
    const initialDateRange = useMemo(
        () => (today === undefined ? undefined : lookbackUntil(today)),
        [today],
    );
    const [chosenDateRange, setChosenDateRange] = useState<
        DateRange | null | undefined
    >(null);
    const dateRange =
        chosenDateRange === null ? initialDateRange : chosenDateRange;

    const range = useMemo(() => {
        return today && dateRange?.from
            ? {
                  from: localIsoDate(dateRange.from),
                  to: localIsoDate(dateRange.to ?? today),
              }
            : null;
    }, [dateRange, today]);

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
        isCredentialsLoading ||
        (!!credentialId &&
            (today === undefined || (range !== null && txnsQ.isPending)));
    const hasExternalFilters = chosenDateRange !== null;

    const columns = useMemo<DataTableColumn<TxnRow>[]>(
        () => [
            {
                accessorKey: 'txnId',
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {row.original.txnId}
                    </span>
                ),
                header: t('id'),
            },
            {
                accessorKey: 'date',
                cell: ({ row }) => (
                    <span className="tabular-nums">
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
                    <span className="tabular-nums">
                        {format.signedAmount(
                            directedAmount(
                                row.original.direction,
                                row.original.sourceAmount,
                            ),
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
                    <span className="text-muted-foreground tabular-nums">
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
                            <span className="text-muted-foreground tabular-nums">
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
                meta: {
                    pending: () => (
                        <div className="flex flex-col items-start gap-0.5">
                            <Badge className="h-5.5">
                                <SkeletonText className="w-16" />
                            </Badge>
                            <span>
                                <SkeletonText className="w-48" />
                            </span>
                        </div>
                    ),
                },
            },
        ],
        [directionLabel, format, rows, t],
    );

    if (!isCredentialsLoading && !isConnectionsFailed && source === undefined)
        return <NoConnectionPanel role={CredentialRole.Transactions} />;

    return (
        <ToolPanel
            description={
                isConnectionsFailed ? undefined : (
                    <span className="inline-flex flex-wrap gap-x-4">
                        <ActiveConnectionNote
                            credential={source}
                            isLoading={isCredentialsLoading}
                            role={CredentialRole.Transactions}
                        />
                        <ActiveConnectionNote
                            credential={accounting}
                            isLoading={isCredentialsLoading}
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
                    areFiltersPermanent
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
                            {today === undefined ? (
                                <Button
                                    aria-label={t('dateFilter')}
                                    className={cn(
                                        FILTER_CONTROL_CLASS,
                                        'justify-start gap-2 px-3 font-normal has-[>svg]:px-3',
                                    )}
                                    disabled
                                    type="button"
                                    variant="outline"
                                >
                                    <CalendarIcon className="size-4 text-muted-foreground" />
                                    <SkeletonText className="w-40" />
                                </Button>
                            ) : (
                                <FilterDateRange
                                    align="end"
                                    label={t('dateFilter')}
                                    onChange={setChosenDateRange}
                                    placeholder={t('anyDate')}
                                    value={dateRange}
                                />
                            )}
                        </div>
                    )}
                    initialSorting={[{ desc: true, id: 'date' }]}
                    isLoading={isLoading}
                    onResetFilters={() => setChosenDateRange(null)}
                    rowId={(r) => r.txnId}
                />
            ) : null}
        </ToolPanel>
    );
}
