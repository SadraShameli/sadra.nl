'use client';

import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';
import { z } from 'zod';

import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { EmptyState } from '~/components/ui/empty-state';
import { CredentialRole } from '~/lib/accounting/credentials/index';
import { LedgerCategory } from '~/lib/accounting/providers/eboekhouden/enums';
import { useText } from '~/lib/i18n/useText';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { ActiveConnectionNote } from './ActiveConnectionNote';
import { BrowserCard } from './BrowserCard';
import { NoConnectionPanel } from './NoConnectionPanel';
import { columnWhenAnyRow, labelledColumn } from './tableColumns';
import { useActiveCredentials } from './useActiveCredentials';

const CODE_COLUMN = 'code';
const ID_COLUMN = 'externalId';
const HIDDEN_AT_FIRST = { [ID_COLUMN]: false };
const BY_CODE = [{ desc: false, id: CODE_COLUMN }];

export function LedgersBrowser() {
    type Ledger = RouterOutputs['accounting']['ledgers']['list'][number];
    const { format, t } = useText('accounting.browsers.ledgers');
    const categoryText = useTranslations('accounting.labels.ledgerCategories');
    const ledgerCategoryLabel = useCallback(
        (category: string): string => {
            const known = z.enum(LedgerCategory).safeParse(category);
            return known.success ? categoryText(known.data) : category;
        },
        [categoryText],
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

    const ledgersQ = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    const allLedgers = useMemo(() => ledgersQ.data ?? [], [ledgersQ.data]);
    const isLoading =
        isCredentialsLoading || (!!credentialId && ledgersQ.isPending);

    const columns = useMemo<DataTableColumn<Ledger>[]>(
        () => [
            {
                accessorKey: CODE_COLUMN,
                cell: ({ row }) => (
                    <span className="font-medium tabular-nums">
                        {row.original.code}
                    </span>
                ),
                header: t('code'),
                meta: { cardPriority: DataTableCardPriority.Main },
            },
            {
                accessorKey: 'description',
                header: t('description'),
                meta: { isRowHeader: true },
            },
            labelledColumn<Ledger>({
                cell: ({ row }) => ledgerCategoryLabel(row.original.category),
                codeOf: (row) => row.category,
                collator: format.collator,
                header: t('category'),
                id: 'category',
                labelOf: ledgerCategoryLabel,
                meta: { cardPriority: DataTableCardPriority.Main },
            }),
            ...columnWhenAnyRow<Ledger>(
                allLedgers,
                (ledger) => ledger.group !== null,
                {
                    accessorKey: 'group',
                    cell: ({ row }) =>
                        row.original.group === null ? (
                            <MissingValue />
                        ) : (
                            <span className="text-muted-foreground">
                                {row.original.group}
                            </span>
                        ),
                    header: t('group'),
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
        [allLedgers, format, ledgerCategoryLabel, t],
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
            <StaleDataNotice queries={[ledgersQ]} subject="ledger accounts" />
            {ledgersQ.error && ledgersQ.data === undefined ? (
                <EmptyState
                    action={<RetryFailedLoads />}
                    description={ledgersQ.error.message}
                    title={t('fetchFailed')}
                />
            ) : isLoading || credentialId ? (
                !isLoading && allLedgers.length === 0 ? (
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={BookOpen}
                        title={t('emptyTitle')}
                    />
                ) : (
                    <DataTable
                        aria-label={t('title')}
                        columns={columns}
                        data={allLedgers}
                        emptyState={
                            <EmptyState
                                description={t('noMatches')}
                                icon={BookOpen}
                                title={t('noMatchesTitle')}
                            />
                        }
                        filterPlaceholder={t('search')}
                        headerActions={(table) => (
                            <div className="flex flex-wrap items-center gap-2">
                                <DataTableFacetSelect
                                    column={table.getColumn('category')}
                                    format={ledgerCategoryLabel}
                                    placeholder={t('allCategories')}
                                />
                            </div>
                        )}
                        initialColumnVisibility={HIDDEN_AT_FIRST}
                        initialSorting={BY_CODE}
                        isLoading={isLoading}
                        rowId={(r) => r.externalId}
                    />
                )
            ) : null}
        </BrowserCard>
    );
}
