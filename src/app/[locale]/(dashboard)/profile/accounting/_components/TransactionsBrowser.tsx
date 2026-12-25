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
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    hasActiveTableFilter,
} from '~/components/ui/data-table';
import { DATA_TABLE_BAR_MINIMUM } from '~/components/ui/data-table-page-size';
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
import { BrowserCard } from './BrowserCard';
import {
    directedAmount,
    useDirectionLabel,
    useDirectionOptions,
} from './DirectionBadge';
import { NoConnectionPanel } from './NoConnectionPanel';
import { columnWhenAnyRow, labelledColumn } from './tableColumns';
import { TruncatedText } from './TruncatedText';
import { useActiveCredentials } from './useActiveCredentials';

const MATCHED = '__matched__';
const UNKNOWN = '__unknown__';
const LOOKBACK_DAYS = 90;
const DIRECTION_COLUMN = 'direction';
const ID_COLUMN = 'txnId';
const HIDDEN_AT_FIRST = { [DIRECTION_COLUMN]: false, [ID_COLUMN]: false };
const MATCH_CELL_CLASS =
    'flex min-h-10 min-w-0 flex-col justify-center table-cards:min-h-0 table-cards:items-end';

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
                accessorKey: 'merchant',
                header: t('merchant'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (row) =>
                    directedAmount(row.direction, row.sourceAmount),
                cell: ({ row }) =>
                    format.signedAmount(
                        directedAmount(
                            row.original.direction,
                            row.original.sourceAmount,
                        ),
                        row.original.sourceCurrency,
                    ),
                header: t('amount'),
                id: 'amount',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            ...columnWhenAnyRow<TxnRow>(rows, (r) => r.sourceFee !== 0, {
                accessorKey: 'sourceFee',
                cell: ({ row }) => (
                    <span className="text-muted-foreground">
                        {format.amount(
                            row.original.sourceFee,
                            row.original.sourceFeeCurrency ??
                                row.original.sourceCurrency,
                        )}
                    </span>
                ),
                header: t('fee'),
                meta: { kind: DataTableColumnKind.Number },
            }),
            {
                accessorKey: 'date',
                cell: ({ row }) => format.date(row.original.date),
                header: t('date'),
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Date,
                },
            },
            {
                accessorFn: (row) => row.match?.display ?? t('unknown'),
                cell: ({ row }) => (
                    <TransactionMatchCell match={row.original.match} />
                ),
                filterFn: (row, _columnId, filterValue: string) => {
                    const match = row.original.match;
                    return filterValue === MATCHED
                        ? match !== null
                        : filterValue !== UNKNOWN || match === null;
                },
                header: t('match'),
                id: 'match',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    isLongText: false,
                    pending: () => (
                        <span className={MATCH_CELL_CLASS}>
                            <span>
                                <SkeletonText className="w-24" />
                            </span>
                            <span>
                                <SkeletonText className="w-40" />
                            </span>
                        </span>
                    ),
                },
            },
            labelledColumn<TxnRow>({
                cell: ({ row }) => directionLabel(row.original.direction),
                codeOf: (row) => row.direction,
                collator: format.collator,
                header: t('direction'),
                id: DIRECTION_COLUMN,
                labelOf: directionLabel,
            }),
            {
                accessorKey: ID_COLUMN,
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {row.original.txnId}
                    </span>
                ),
                header: t('id'),
            },
        ],
        [directionLabel, format, rows, t],
    );

    if (!isCredentialsLoading && !isConnectionsFailed && source === undefined)
        return <NoConnectionPanel role={CredentialRole.Transactions} />;

    return (
        <BrowserCard
            connections={
                isConnectionsFailed ? undefined : (
                    <>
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
                    </>
                )
            }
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
                    areFiltersPermanent={
                        !isLoading &&
                        !hasExternalFilters &&
                        rows.length < DATA_TABLE_BAR_MINIMUM
                    }
                    aria-label={t('title')}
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
                                        .getColumn(DIRECTION_COLUMN)
                                        ?.setFilterValue(v)
                                }
                                options={directionOptions}
                                placeholder={t('allDirections')}
                                value={
                                    table
                                        .getColumn(DIRECTION_COLUMN)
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
                                <div className="col-span-2 min-w-0 *:w-full md:contents md:*:w-auto">
                                    <FilterDateRange
                                        align="end"
                                        label={t('dateFilter')}
                                        onChange={setChosenDateRange}
                                        placeholder={t('anyDate')}
                                        value={dateRange}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                    initialColumnVisibility={HIDDEN_AT_FIRST}
                    initialSorting={[{ desc: true, id: 'date' }]}
                    isLoading={isLoading}
                    onResetFilters={() => setChosenDateRange(null)}
                    rowId={(r) => r.txnId}
                />
            ) : null}
        </BrowserCard>
    );
}

function TransactionMatchCell({
    match,
}: {
    readonly match: null | TransactionMatch;
}) {
    const t = useTranslations('accounting.browsers.transactions');
    return (
        <div className={MATCH_CELL_CLASS}>
            {match === null ? (
                <Badge className="w-fit">{t('unknown')}</Badge>
            ) : (
                <>
                    <span>{match.display}</span>
                    <TruncatedText
                        className="max-w-72"
                        text={match.ledgerLabel}
                    />
                </>
            )}
        </div>
    );
}
