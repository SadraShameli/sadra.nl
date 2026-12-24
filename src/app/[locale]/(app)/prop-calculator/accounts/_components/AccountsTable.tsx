'use client';

import { useQuery } from '@tanstack/react-query';
import {
    Archive,
    ArchiveRestore,
    ArrowDownUp,
    ExternalLink,
    Pencil,
    Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { FilterToolbar } from '~/components/FilterToolbar';
import { InfoNote } from '~/components/InfoNote';
import { MissingValue } from '~/components/MissingValue';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import {
    deleteRowAction,
    linkRowAction,
    type RowAction,
    RowActionKind,
    rowActionsColumn,
    StandardRowAction,
} from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { SEARCH_FIELD_CLASS } from '~/components/ui/filter-control';
import { FilterSelect } from '~/components/ui/filter-select';
import { FilterToggle } from '~/components/ui/filter-toggle';
import InfoPopover from '~/components/ui/info-popover';
import { Input } from '~/components/ui/input';
import { Skeleton } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { WarningNote } from '~/components/WarningNote';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    AccountStage,
    accountStageLabel,
    AccountStatus,
    type ExternalFirmName,
    firmKeyId,
    isActiveAccount,
    usdCentsText,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import { routes } from '~/lib/site/routes';
import { parseEnum } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { type AccountDetailText } from './AccountDetailText';
import {
    ACCOUNT_LIST_INPUT,
    accountFirmLabel,
    type AccountListFilters,
    type AccountListRow,
    type AccountListSort,
    accountPlanLabel,
    AccountSortKey,
    accountStatusLabel,
    accountTagOptions,
    buildAccountListRows,
    DEFAULT_ACCOUNT_LIST_FILTERS,
    DEFAULT_ACCOUNT_LIST_SORT,
    filterAccountRows,
    hasActiveAccountFilters,
    sortAccountRows,
    SortDirection,
} from './accountListFilters';
import {
    ExpectedPayoutsValue,
    NextActionFigure,
    NextPayoutFigure,
    ValueDetailLines,
} from './AccountValueCells';
import { type AccountValueColumns } from './accountValueColumns';
import {
    firmKeyOfOption,
    type LedgerOnlyFirmOption,
    ledgerOnlyFirmOptions,
} from './externalFirmOptions';
import { ComputingFigure } from './FigureText';
import {
    ErrorNoticeTitle,
    FirmListNotice,
    QueryErrorNotice,
} from './QueryErrorNotice';
import { messageWithConsequence } from './sentenceText';
import {
    type LifecycleAccount,
    useAccountArchiving,
    useAccountRemoval,
} from './useAccountLifecycle';
import {
    type AccountValues,
    expectedValuesOf,
    hasPendingValues,
} from './useAccountValues';

const OPTION_PREFIX = 'option:';

enum AccountColumn {
    Account = 'account',
    Balance = 'balance',
    CopyGroup = 'copy-group',
    Cushion = 'cushion',
    ExpectedPayouts = 'expected-payouts',
    FirmAndPlan = 'firm-and-plan',
    NextAction = 'next-action',
    NextPayout = 'next-payout',
    Stage = 'stage',
    Status = 'status',
}

interface AccountColumnsInput {
    readonly externalFirms: readonly ExternalFirmName[];
    readonly groupNames: ReadonlyMap<string, string>;
    readonly valueColumns: ReadonlyMap<string, AccountValueColumns>;
}

interface FilterOption {
    readonly label: string;
    readonly value: string;
}

interface FilterOptions {
    readonly firms: readonly LedgerOnlyFirmOption[];
    readonly groups: readonly FilterOption[];
    readonly stages: readonly FilterOption[];
    readonly statuses: readonly FilterOption[];
    readonly tags: readonly FilterOption[];
}

export function AccountsTableWithValues({
    values,
}: {
    readonly values: AccountValues;
}) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const snapshotsQuery = useQuery(
        api.propAccounts.snapshot.latestTwoForAll.queryOptions(),
    );
    const groupsQuery = useQuery(
        api.propAccounts.copyGroup.list.queryOptions(),
    );
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    const [filters, setFilters] = useState<AccountListFilters>(
        DEFAULT_ACCOUNT_LIST_FILTERS,
    );
    const [sort, setSort] = useState<AccountListSort>(
        DEFAULT_ACCOUNT_LIST_SORT,
    );
    const archiving = useAccountArchiving();
    const removal = useAccountRemoval();

    const isComputing = hasPendingValues(values);

    const accounts = accountsQuery.data;
    const snapshots = snapshotsQuery.data;
    const rows = useMemo(
        () =>
            accounts === undefined
                ? []
                : buildAccountListRows(
                      text,
                      accountsText,
                      accounts,
                      snapshots ?? [],
                      values.boards,
                      expectedValuesOf(values),
                  ),
        [accountsText, accounts, snapshots, text, values],
    );
    const visible = useMemo(
        () => sortAccountRows(format, filterAccountRows(rows, filters), sort),
        [format, rows, filters, sort],
    );
    const groupNames = useMemo(
        () =>
            new Map(
                (groupsQuery.data ?? []).map((group) => [group.id, group.name]),
            ),
        [groupsQuery.data],
    );

    if (accountsQuery.isPending) {
        return (
            <Skeleton
                aria-label={t('accounts.loading')}
                className="h-64 w-full"
                role="status"
            />
        );
    }
    if (accounts === undefined) {
        return (
            <QueryErrorNotice
                query={accountsQuery}
                title={ErrorNoticeTitle.Accounts}
                titleAs="h2"
            />
        );
    }
    if (accounts.length === 0) {
        return (
            <EmptyState
                action={
                    <Button asChild>
                        <Link href={routes.propCalculator.accounts.new}>
                            {t('accounts.empty.action')}
                        </Link>
                    </Button>
                }
                description={t('accounts.empty.description')}
                icon={Wallet}
                title={t('accounts.empty.title')}
            />
        );
    }

    const filterOptions: FilterOptions = {
        firms: ledgerOnlyFirmOptions(format, externalFirmsQuery.data ?? []),
        groups: (groupsQuery.data ?? []).map((group) => ({
            label: group.name,
            value: group.id,
        })),
        stages: Object.values(AccountStage).map((stage) => ({
            label: accountStageLabel(accountsText, stage),
            value: stage,
        })),
        statuses: Object.values(AccountStatus).map((status) => ({
            label: accountStatusLabel(text, status),
            value: status,
        })),
        tags: accountTagOptions(accounts).map((tag) => ({
            label: tag,
            value: tag,
        })),
    };

    return (
        <section
            aria-labelledby="prop-accounts-list-heading"
            className="app-prop-accounts__list"
        >
            <ToolPanel
                isComputing={isComputing}
                title={t('accounts.title')}
                titleId="prop-accounts-list-heading"
            >
                {accountsQuery.isError && (
                    <StatusRow
                        actions={<RetryFailedLoads />}
                        detail={messageWithConsequence(
                            accountsQuery.error.message,
                            t('accounts.loadedConsequence'),
                        )}
                        title={t('accounts.refreshFailed')}
                        tone={StatusTone.Warn}
                    />
                )}
                <StaleDataNotice
                    queries={[snapshotsQuery]}
                    subject="balances"
                />
                {snapshotsQuery.isError && snapshots === undefined && (
                    <QueryErrorNotice
                        query={snapshotsQuery}
                        title={t('accounts.balancesFailed')}
                    />
                )}
                <FirmListNotice
                    consequence={t('accounts.unlistedFirmConsequence')}
                    query={externalFirmsQuery}
                />
                <StaleDataNotice
                    queries={[groupsQuery]}
                    subject="copy groups"
                />
                {groupsQuery.isError && groupsQuery.data === undefined && (
                    <QueryErrorNotice
                        query={groupsQuery}
                        title={t('accounts.copyGroupsFailed')}
                    />
                )}
                <AccountListFilterBar
                    filters={filters}
                    onFiltersChange={setFilters}
                    onSortChange={setSort}
                    options={filterOptions}
                    sort={sort}
                />
                {values.notice !== null && (
                    <QueryErrorNotice
                        message={values.notice}
                        title={ErrorNoticeTitle.Values}
                    />
                )}
                {sort.key === AccountSortKey.Readiness &&
                    values.boards === null && (
                        <InfoNote>
                            {t('accounts.sort.readinessPending')}
                        </InfoNote>
                    )}
                {visible.length === 0 ? (
                    <EmptyState
                        description={t('accounts.noMatch.description')}
                        title={t('accounts.noMatch.title')}
                    />
                ) : (
                    <DataTable
                        columns={[
                            ...accountColumns(text, accountsText, {
                                externalFirms: externalFirmsQuery.data ?? [],
                                groupNames,
                                valueColumns: values.columns,
                            }),
                            rowActionsColumn<AccountListRow>({
                                actionsOf: (row) =>
                                    accountRowActions(text, row, {
                                        onArchiveToggle: () => {
                                            archiving.toggle(row.account);
                                        },
                                        onDelete: () => {
                                            removal.remove(row.account);
                                        },
                                    }),
                                isPendingOf: ({ account }) =>
                                    archiving.isPendingFor(account.id) ||
                                    removal.isPendingFor(account.id),
                                labelOf: ({ account }) => account.label,
                            }),
                        ]}
                        data={[...visible]}
                        isSortable={false}
                        pageSize={null}
                        rowId={(row) => row.account.id}
                        tableClassName="[&_tbody_th]:align-top [&_td]:align-top"
                    />
                )}
            </ToolPanel>
        </section>
    );
}

export function ArchiveAccountButton({
    account,
}: {
    account: LifecycleAccount;
}) {
    const { t } = useText('propAccountDetail');
    const archiving = useAccountArchiving();
    const isArchived = account.archivedAt !== null;
    return (
        <Button
            aria-label={t(
                isArchived
                    ? 'accounts.actions.restoreNamed'
                    : 'accounts.actions.archiveNamed',
                {
                    account: account.label,
                },
            )}
            disabled={archiving.isPendingFor(account.id)}
            onClick={() => {
                archiving.toggle(account);
            }}
            size="icon"
            variant="ghost"
        >
            {isArchived ? <ArchiveRestore /> : <Archive />}
        </Button>
    );
}

function accountColumns(
    text: AccountDetailText,
    accountsText: AccountsText,
    { externalFirms, groupNames, valueColumns }: AccountColumnsInput,
): DataTableColumn<AccountListRow>[] {
    const { format, t } = text;
    return [
        {
            cell: ({ row: { original: row } }) => {
                const { account } = row;
                return (
                    <>
                        <Link
                            className="font-medium underline-offset-4 hover:underline"
                            href={routes.propCalculator.accounts.detail(
                                account.id,
                            )}
                            prefetch
                        >
                            {account.label}
                        </Link>
                        {account.tags.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                                {account.tags.map((tag) => (
                                    <Badge key={tag}>{tag}</Badge>
                                ))}
                            </div>
                        )}
                        {account.notes !== null && account.notes !== '' && (
                            <p className="mt-1 line-clamp-2 max-w-xs text-xs whitespace-pre-line text-muted-foreground">
                                {account.notes}
                            </p>
                        )}
                        {account.archivedAt !== null && (
                            <Badge className="mt-1">
                                {t('accounts.archived')}
                            </Badge>
                        )}
                    </>
                );
            },
            header: t('accounts.column.account'),
            id: AccountColumn.Account,
            meta: { isRowHeader: true },
        },
        {
            cell: ({ row: { original: row } }) => (
                <>
                    <div>
                        {accountFirmLabel(
                            accountsText,
                            row.account,
                            externalFirms,
                        )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {accountPlanLabel(row.account)}
                    </div>
                    {row.isLedgerOnly && (
                        <Badge className="mt-1">
                            {t('accounts.ledgerOnly')}
                        </Badge>
                    )}
                    {row.planIssue !== null && (
                        <div className="mt-1 flex items-start gap-1.5 text-xs">
                            <WarningNote>
                                {t('accounts.readOnly.badge', {
                                    issue: row.planIssue,
                                })}
                            </WarningNote>
                            {row.readOnlyNotice !== null && (
                                <InfoPopover
                                    title={t('accounts.readOnly.title', {
                                        account: row.account.label,
                                    })}
                                >
                                    <p>{row.readOnlyNotice}</p>
                                </InfoPopover>
                            )}
                        </div>
                    )}
                </>
            ),
            header: t('accounts.column.firmAndPlan'),
            id: AccountColumn.FirmAndPlan,
        },
        {
            cell: ({ row: { original: row } }) =>
                accountStageLabel(accountsText, row.account.stage),
            header: t('accounts.column.stage'),
            id: AccountColumn.Stage,
        },
        {
            cell: ({ row: { original: row } }) =>
                accountStatusLabel(text, row.account.status),
            header: t('accounts.column.status'),
            id: AccountColumn.Status,
        },
        {
            cell: valueCell(
                valueColumns,
                (account) => inactiveReason(text, account),
                <ComputingFigure />,
                (columns) => <NextActionFigure action={columns.action} />,
            ),
            header: t('accounts.column.nextAction'),
            id: AccountColumn.NextAction,
        },
        {
            cell: valueCell(
                valueColumns,
                () => t('accounts.notValued'),
                null,
                (columns) => (
                    <>
                        <ExpectedPayoutsValue
                            expectedPayouts={columns.expectedPayouts}
                        />
                        <ValueDetailLines columns={columns} />
                    </>
                ),
            ),
            header: t('accounts.column.expectedPayouts'),
            id: AccountColumn.ExpectedPayouts,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: valueCell(
                valueColumns,
                () => t('accounts.noNextPayout'),
                null,
                (columns) => (
                    <NextPayoutFigure
                        isNoteCollapsed
                        nextPayout={columns.nextPayout}
                    />
                ),
            ),
            header: t('accounts.column.nextPayout'),
            id: AccountColumn.NextPayout,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: row } }) =>
                row.latestSnapshot === null ? (
                    <MissingValue reason={t('accounts.noBalance')} />
                ) : (
                    <>
                        <div>
                            {usdCentsText(
                                format,
                                row.latestSnapshot.balanceCents,
                            )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {t('accounts.asOf', {
                                date: format.date(row.latestSnapshot.asOf),
                            })}
                        </div>
                    </>
                ),
            header: t('accounts.column.balance'),
            id: AccountColumn.Balance,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: row } }) =>
                row.cushionCents === null ? (
                    <MissingValue
                        reason={
                            row.latestSnapshot === null
                                ? t('accounts.noBalance')
                                : (row.cushionMissingReason ?? undefined)
                        }
                    />
                ) : (
                    usdCentsText(format, row.cushionCents)
                ),
            header: t('accounts.column.cushion'),
            id: AccountColumn.Cushion,
            meta: { align: DataTableAlign.End },
        },
        {
            cell: ({ row: { original: row } }) =>
                row.account.copyGroupId === null
                    ? t('accounts.noCopyGroup')
                    : (groupNames.get(row.account.copyGroupId) ??
                      t('accounts.noCopyGroup')),
            header: t('accounts.column.copyGroup'),
            id: AccountColumn.CopyGroup,
        },
    ];
}

function AccountFilterSelect({
    label,
    onChange,
    options,
    placeholder,
    value,
}: {
    label: string;
    onChange: (value: null | string) => void;
    options: readonly FilterOption[];
    placeholder: string;
    value: null | string;
}) {
    return (
        <FilterSelect
            label={label}
            onValueChange={(next) => {
                onChange(
                    next === undefined
                        ? null
                        : next.slice(OPTION_PREFIX.length),
                );
            }}
            options={options.map((option) => ({
                label: option.label,
                value: encodeOption(option.value),
            }))}
            placeholder={placeholder}
            value={value === null ? undefined : encodeOption(value)}
        />
    );
}

function AccountListFilterBar({
    filters,
    onFiltersChange,
    onSortChange,
    options,
    sort,
}: {
    filters: AccountListFilters;
    onFiltersChange: (next: AccountListFilters) => void;
    onSortChange: (next: AccountListSort) => void;
    options: FilterOptions;
    sort: AccountListSort;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <FilterToolbar label={t('accounts.filter.toolbar')}>
            <AccountFilterSelect
                label={t('accounts.filter.firm')}
                onChange={(value) => {
                    onFiltersChange({
                        ...filters,
                        firmKey:
                            value === null
                                ? null
                                : firmKeyOfOption(options.firms, value),
                    });
                }}
                options={options.firms}
                placeholder={t('accounts.filter.all.firms')}
                value={
                    filters.firmKey === null ? null : firmKeyId(filters.firmKey)
                }
            />
            <AccountFilterSelect
                label={t('accounts.filter.stage')}
                onChange={(value) => {
                    onFiltersChange({
                        ...filters,
                        stage: parseEnum(AccountStage, value),
                    });
                }}
                options={options.stages}
                placeholder={t('accounts.filter.all.stages')}
                value={filters.stage}
            />
            <AccountFilterSelect
                label={t('accounts.filter.status')}
                onChange={(value) => {
                    onFiltersChange({
                        ...filters,
                        status: parseEnum(AccountStatus, value),
                    });
                }}
                options={options.statuses}
                placeholder={t('accounts.filter.all.statuses')}
                value={filters.status}
            />
            <AccountFilterSelect
                label={t('accounts.filter.copyGroup')}
                onChange={(value) => {
                    onFiltersChange({ ...filters, copyGroupId: value });
                }}
                options={options.groups}
                placeholder={t('accounts.filter.all.copyGroups')}
                value={filters.copyGroupId}
            />
            <AccountFilterSelect
                label={t('accounts.filter.tag')}
                onChange={(value) => {
                    onFiltersChange({ ...filters, tag: value });
                }}
                options={options.tags}
                placeholder={t('accounts.filter.all.tags')}
                value={filters.tag}
            />
            <FilterToggle
                isPressed={filters.includeArchived}
                label={t('accounts.filter.showArchived')}
                onPressedChange={(pressed) => {
                    onFiltersChange({ ...filters, includeArchived: pressed });
                }}
            />
            <ToolbarSelect
                label={t('accounts.sort.by')}
                onValueChange={(value) => {
                    const key = parseEnum(AccountSortKey, value);
                    if (key !== null) onSortChange({ ...sort, key });
                }}
                options={Object.values(AccountSortKey).map((key) => ({
                    label: t(`accounts.sort.key.${key}`),
                    value: key,
                }))}
                value={sort.key}
            />
            <Button
                aria-label={t(
                    sort.direction === SortDirection.Ascending
                        ? 'accounts.sort.ascending'
                        : 'accounts.sort.descending',
                )}
                onClick={() => {
                    onSortChange({
                        ...sort,
                        direction:
                            sort.direction === SortDirection.Ascending
                                ? SortDirection.Descending
                                : SortDirection.Ascending,
                    });
                }}
                size="icon-sm"
                type="button"
                variant="outline"
            >
                <ArrowDownUp />
            </Button>
            <Input
                aria-label={t('accounts.filter.search')}
                className={SEARCH_FIELD_CLASS}
                onChange={(event) => {
                    onFiltersChange({ ...filters, search: event.target.value });
                }}
                placeholder={t('accounts.filter.search')}
                value={filters.search}
            />
            <ClearFiltersButton
                active={hasActiveAccountFilters(filters)}
                onReset={() => {
                    onFiltersChange(DEFAULT_ACCOUNT_LIST_FILTERS);
                }}
            />
        </FilterToolbar>
    );
}

function accountRowActions(
    { t }: AccountDetailText,
    { account, isReadOnly }: AccountListRow,
    {
        onArchiveToggle,
        onDelete,
    }: {
        readonly onArchiveToggle: () => void;
        readonly onDelete: () => void;
    },
): readonly RowAction[] {
    return [
        linkRowAction({
            href: routes.propCalculator.accounts.detail(account.id),
            icon: ExternalLink,
            label: t('accounts.actions.open'),
        }),
        linkRowAction({
            href: routes.propCalculator.accounts.edit(account.id),
            icon: Pencil,
            isDisabled: isReadOnly,
            label: { standard: StandardRowAction.Edit },
        }),
        account.archivedAt === null
            ? {
                  confirm: {
                      confirmLabel: t('accounts.actions.archive'),
                      description: t('accounts.actions.archiveDescription'),
                      title: t('accounts.actions.archiveTitle', {
                          account: account.label,
                      }),
                  },
                  icon: Archive,
                  kind: RowActionKind.Select,
                  label: t('accounts.actions.archive'),
                  onSelect: onArchiveToggle,
              }
            : {
                  icon: ArchiveRestore,
                  kind: RowActionKind.Select,
                  label: t('accounts.actions.restore'),
                  onSelect: onArchiveToggle,
              },
        deleteRowAction({
            description: t('accounts.actions.deleteDescription'),
            onDelete,
            title: t('accounts.actions.deleteTitle', {
                account: account.label,
            }),
        }),
    ];
}

function encodeOption(value: string): string {
    return `${OPTION_PREFIX}${value}`;
}

function inactiveReason(
    text: AccountDetailText,
    account: AccountListRow['account'],
): string {
    return account.archivedAt === null
        ? accountStatusLabel(text, account.status)
        : text.t('accounts.archived');
}

function valueCell(
    valueColumns: AccountColumnsInput['valueColumns'],
    inactive: (account: AccountListRow['account']) => React.ReactNode,
    computing: React.ReactNode,
    ready: (columns: AccountValueColumns) => React.ReactNode,
): DataTableColumn<AccountListRow>['cell'] {
    return ({ row: { original: row } }) => {
        if (!isActiveAccount(row.account)) {
            return (
                <span className="text-muted-foreground">
                    {inactive(row.account)}
                </span>
            );
        }
        const columns = valueColumns.get(row.account.id);
        return columns === undefined ? computing : ready(columns);
    };
}
