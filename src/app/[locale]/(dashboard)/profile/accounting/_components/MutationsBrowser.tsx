'use client';

import { useQuery } from '@tanstack/react-query';
import { ListChecks } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { z } from 'zod';

import type { BookingDirection } from '~/lib/accounting/core/types';

import { InfoNote } from '~/components/InfoNote';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { SkeletonText } from '~/components/ui/skeleton';
import { mutationTitle } from '~/lib/accounting/core/BookingDescription';
import { moneyDirectionOf } from '~/lib/accounting/core/MutationKind';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import {
    MUTATION_TYPE_LABEL,
    MutationType,
} from '~/lib/accounting/providers/eboekhouden/enums';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { ActiveConnectionNote } from './ActiveConnectionNote';
import { BrowserCard } from './BrowserCard';
import { directedAmount } from './DirectionBadge';
import { LoadFailure } from './LoadFailure';
import { NoConnectionPanel } from './NoConnectionPanel';
import { columnWhenAnyRow, labelledColumn } from './tableColumns';
import { TruncatedText } from './TruncatedText';
import { useActiveCredentials } from './useActiveCredentials';

const ALL = '__all__';
const ID_COLUMN = 'externalId';
const HIDDEN_AT_FIRST = { [ID_COLUMN]: false };

const MUTATION_LIST_LIMIT = 2000;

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
                limit: MUTATION_LIST_LIMIT,
            },
            { enabled: !!credentialId },
        ),
    );
    const isListFull = mutationsQ.data?.length === MUTATION_LIST_LIMIT;
    const countQ = useQuery(
        api.accounting.mutations.count.queryOptions(
            { credentialId, dateFrom, dateTo },
            { enabled: isListFull },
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
        !isLoading && !hasFilters && allMutations.length === 0;
    const reset = () => {
        setTypeFilter(ALL);
        setDateRange(undefined);
    };

    const hasDescriptions =
        isLoading || allMutations.some((m) => m.description !== null);
    const titleOf = useCallback(
        (mutation: Mutation) =>
            mutationTitle(mutation) ?? mutationTypeLabel(mutation.type),
        [mutationTypeLabel],
    );

    const columns = useMemo<DataTableColumn<Mutation>[]>(
        () => [
            ...(hasDescriptions
                ? [
                      {
                          accessorFn: titleOf,
                          header: t('description'),
                          id: 'description',
                          meta: { isRowHeader: true, isShortened: true },
                      },
                  ]
                : []),
            ...columnWhenAnyRow<Mutation>(
                allMutations,
                (m) => m.amount !== null,
                {
                    accessorFn: ({ amount, type }) =>
                        amount === null
                            ? null
                            : directedAmount(directionOf(type) ?? 'IN', amount),
                    cell: ({ row: { original } }) => {
                        const { amount, type } = original;
                        if (amount === null) return <MissingValue />;
                        const direction = directionOf(type);
                        return direction === null
                            ? format.euros(amount)
                            : format.signedAmount(
                                  directedAmount(direction, amount),
                                  'EUR',
                              );
                    },
                    header: t('amount'),
                    id: 'amount',
                    meta: {
                        cardPriority: DataTableCardPriority.Main,
                        kind: DataTableColumnKind.Number,
                    },
                },
                isLoading,
            ),
            {
                accessorKey: 'date',
                cell: ({ row }) => format.date(row.original.date),
                header: t('date'),
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Date,
                },
            },
            labelledColumn<Mutation>({
                cell: ({ row }) => mutationTypeLabel(row.original.type),
                codeOf: (row) => row.type,
                collator: format.collator,
                header: t('type'),
                id: 'type',
                labelOf: mutationTypeLabel,
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    isRowHeader: !hasDescriptions,
                },
            }),
            {
                accessorFn: (r) => ledgerLabelById.get(r.ledgerId) ?? '',
                cell: ({ row }) => {
                    if (isLedgersPending) {
                        return <SkeletonText className="w-32" />;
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
                        <span>{label}</span>
                    );
                },
                header: t('ledger'),
                id: 'ledger',
            },
            ...columnWhenAnyRow<Mutation>(
                allMutations,
                (m) => m.paymentReference !== null,
                {
                    accessorKey: 'paymentReference',
                    cell: ({ row }) =>
                        row.original.paymentReference === null ? (
                            <MissingValue />
                        ) : (
                            <TruncatedText
                                className="max-w-24"
                                text={row.original.paymentReference}
                            />
                        ),
                    header: t('reference'),
                },
            ),
            {
                accessorKey: ID_COLUMN,
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {row.original.externalId}
                    </span>
                ),
                header: t('id'),
            },
        ],
        [
            allMutations,
            format,
            hasDescriptions,
            isLedgersPending,
            isLoading,
            ledgerLabelById,
            ledgersErrorMessage,
            mutationTypeLabel,
            t,
            titleOf,
        ],
    );

    if (
        !isCredentialsLoading &&
        !isConnectionsFailed &&
        accounting === undefined
    )
        return <NoConnectionPanel role={CredentialRole.Accounting} />;

    return (
        <BrowserCard
            connections={
                isConnectionsFailed ? undefined : (
                    <ActiveConnectionNote
                        credential={accounting}
                        isLoading={isCredentialsLoading}
                        role={CredentialRole.Accounting}
                    />
                )
            }
        >
            <LoadNotice noun={loads('connections')} query={connections} />
            <StaleDataNotice queries={[mutationsQ]} subject="mutations" />
            {isListFull && (
                <InfoNote>
                    {t('limited', {
                        shown: format.count(MUTATION_LIST_LIMIT),
                        total:
                            typeof countQ.data === 'number'
                                ? format.count(countQ.data)
                                : 'unknown',
                    })}
                </InfoNote>
            )}
            {mutationsQ.error && mutationsQ.data === undefined ? (
                <LoadFailure noun={loads('entries')} query={mutationsQ} />
            ) : isLoading || credentialId ? (
                isCollectionEmpty ? (
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={ListChecks}
                        title={t('emptyTitle')}
                    />
                ) : (
                    <DataTable
                        aria-label={t('title')}
                        columns={columns}
                        data={rows}
                        emptyState={
                            <NoMatchesState
                                icon={ListChecks}
                                noun={t('noun')}
                            />
                        }
                        filterPlaceholder={t('search')}
                        hasExternalFilters={hasFilters}
                        headerActions={
                            <>
                                <FilterSelect
                                    label={t('type')}
                                    onValueChange={(v) =>
                                        setTypeFilter(v ?? ALL)
                                    }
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
                                    label={t('dateFilter')}
                                    onChange={setDateRange}
                                    placeholder={t('anyDate')}
                                    value={dateRange}
                                />
                            </>
                        }
                        initialColumnVisibility={HIDDEN_AT_FIRST}
                        initialSorting={[{ desc: true, id: 'date' }]}
                        isLoading={isLoading}
                        onResetFilters={reset}
                        rowId={(r) => r.externalId}
                    />
                )
            ) : null}
        </BrowserCard>
    );
}

function directionOf(type: string): BookingDirection | null {
    const known = z.enum(MutationType).safeParse(type);
    return known.success
        ? moneyDirectionOf(MUTATION_TYPE_LABEL[known.data])
        : null;
}
