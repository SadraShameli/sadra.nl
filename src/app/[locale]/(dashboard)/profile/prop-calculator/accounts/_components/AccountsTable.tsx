'use client';

import { useQuery } from '@tanstack/react-query';
import {
    Archive,
    ArchiveRestore,
    ExternalLink,
    Pencil,
    Plus,
    Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { StatusBadge } from '~/components/dashboard';
import { MissingValue } from '~/components/MissingValue';
import { useIsPagePending } from '~/components/PendingPage';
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
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    DataTableCardPriority,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { DATA_TABLE_BAR_MINIMUM } from '~/components/ui/data-table-page-size';
import { EmptyState, EmptyStatePanel } from '~/components/ui/empty-state';
import { FilterSelect } from '~/components/ui/filter-select';
import { FilterToggle } from '~/components/ui/filter-toggle';
import InfoPopover from '~/components/ui/info-popover';
import { SkeletonText } from '~/components/ui/skeleton';
import { WarningNote } from '~/components/WarningNote';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    AccountStage,
    accountStageLabel,
    AccountStatus,
    type ExternalFirmName,
    firmKeyId,
    firmKeyOf,
    isActiveAccount,
    isEndedAccountRow,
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
    accountPlanLabel,
    accountStatusLabel,
    accountTagOptions,
    buildAccountListRows,
    compareAccountRows,
    DEFAULT_ACCOUNT_LIST_FILTERS,
    filterAccountRows,
    hasActiveAccountFilters,
} from './accountListFilters';
import { ACCOUNT_STATUS_TONE } from './accountStatusTone';
import {
    ExpectedPayoutsValue,
    NextActionFigure,
    NextPayoutFigure,
} from './AccountValueCells';
import { type AccountValueColumns } from './accountValueColumns';
import {
    firmKeyOfOption,
    type LedgerOnlyFirmOption,
    ledgerOnlyFirmOptions,
} from './externalFirmOptions';
import { ComputingFigure } from './FigureText';
import { FiguresState } from './overview/FiguresState';
import {
    ErrorNoticeTitle,
    FirmListNotice,
    QueryErrorNotice,
} from './QueryErrorNotice';
import { messageWithConsequence } from './sentenceText';
import { useAccountArchiving, useAccountRemoval } from './useAccountLifecycle';
import { type AccountValues, expectedValuesOf } from './useAccountValues';

const OPTION_PREFIX = 'option:';

const PENDING_ACCOUNTS = 5;

enum AccountColumn {
    Account = 'account',
    Balance = 'balance',
    CopyGroup = 'copy-group',
    Cushion = 'cushion',
    ExpectedPayouts = 'expected-payouts',
    NextAction = 'next-action',
    NextPayout = 'next-payout',
    Notes = 'notes',
}

const BY_NAME = [{ desc: false, id: AccountColumn.Account }];

const HIDDEN_AT_FIRST = {
    [AccountColumn.CopyGroup]: false,
    [AccountColumn.Notes]: false,
};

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
    const archiving = useAccountArchiving();
    const removal = useAccountRemoval();

    const isPending = useIsPagePending() || accountsQuery.isPending;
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
        () =>
            filterAccountRows(rows, filters).toSorted((left, right) =>
                compareAccountRows(format, left, right),
            ),
        [format, rows, filters],
    );
    const groupNames = useMemo(
        () =>
            new Map(
                (groupsQuery.data ?? []).map((group) => [group.id, group.name]),
            ),
        [groupsQuery.data],
    );

    if (!isPending && accounts === undefined) {
        return (
            <QueryErrorNotice
                query={accountsQuery}
                title={ErrorNoticeTitle.Accounts}
                titleAs="h2"
            />
        );
    }
    if (!isPending && accounts?.length === 0) {
        return (
            <EmptyStatePanel
                action={<FirstSteps />}
                description={t('accounts.empty.description')}
                icon={Wallet}
                title={t('accounts.empty.title')}
            />
        );
    }

    const ownFirmKeys = new Set(
        rows.map(({ account }) => firmKeyId(firmKeyOf(account))),
    );
    const hasArchived = (accounts ?? []).some(
        (account) => account.archivedAt !== null,
    );
    const listedRows = filterAccountRows(rows, {
        ...DEFAULT_ACCOUNT_LIST_FILTERS,
        includeArchived: filters.includeArchived,
    });
    const hasFilters = listedRows.length >= DATA_TABLE_BAR_MINIMUM;
    const filterOptions: FilterOptions = {
        firms: ledgerOnlyFirmOptions(
            format,
            externalFirmsQuery.data ?? [],
        ).filter(({ value }) => ownFirmKeys.has(value)),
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
        tags: accountTagOptions(accounts ?? []).map((tag) => ({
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
                actions={
                    hasArchived ? (
                        <FilterToggle
                            isPressed={filters.includeArchived}
                            label={t('accounts.filter.showArchived')}
                            onPressedChange={(includeArchived) => {
                                setFilters({ ...filters, includeArchived });
                            }}
                        />
                    ) : (
                        <span aria-hidden className="h-9 max-md:h-10" />
                    )
                }
                description={<FiguresState />}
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
                {values.notice !== null && (
                    <QueryErrorNotice
                        message={values.notice}
                        title={ErrorNoticeTitle.Values}
                    />
                )}
                <DataTable
                    areFiltersFolded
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
                    emptyState={
                        <EmptyState
                            description={t('accounts.noMatch.description')}
                            title={t('accounts.noMatch.title')}
                        />
                    }
                    filterPlaceholder={t('accounts.filter.search')}
                    hasExternalFilters={hasActiveAccountFilters(filters)}
                    headerActions={
                        hasFilters ? (
                            <AccountListFilterFields
                                filters={filters}
                                onFiltersChange={setFilters}
                                options={filterOptions}
                            />
                        ) : undefined
                    }
                    initialColumnVisibility={HIDDEN_AT_FIRST}
                    initialSorting={BY_NAME}
                    isLoading={isPending}
                    onResetFilters={() => {
                        setFilters({
                            ...DEFAULT_ACCOUNT_LIST_FILTERS,
                            includeArchived: filters.includeArchived,
                        });
                    }}
                    rowId={(row) => row.account.id}
                    skeletonRows={PENDING_ACCOUNTS}
                    totalRows={listedRows.length}
                />
            </ToolPanel>
        </section>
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
            accessorFn: ({ account }) =>
                [
                    account.label,
                    accountFirmLabel(accountsText, account, externalFirms),
                    accountPlanLabel(account),
                    accountStageLabel(accountsText, account.stage),
                    accountStatusLabel(text, account.status),
                    ...account.tags,
                    account.notes ?? '',
                ].join(' '),
            cell: ({ row: { original: row } }) => (
                <AccountNameCell externalFirms={externalFirms} row={row} />
            ),
            header: t('accounts.column.account'),
            id: AccountColumn.Account,
            meta: {
                isRowHeader: true,
                pending: () => <PendingLines className="w-44" lines={1} />,
            },
            sortFn: (left, right) =>
                compareAccountRows(format, left.original, right.original),
        },
        {
            accessorFn: ({ account }) =>
                activeValuesOf(valueColumns, account)?.action.text,
            cell: valueCell(
                valueColumns,
                (account) => inactiveReason(text, account),
                <ComputingFigure />,
                (columns, account) => (
                    <NextActionFigure
                        accountId={account.id}
                        action={columns.action}
                    />
                ),
            ),
            header: t('accounts.column.nextAction'),
            id: AccountColumn.NextAction,
            meta: {
                cardPriority: DataTableCardPriority.Main,
                isLongText: false,
            },
        },
        {
            accessorFn: (row) => row.expectedValueDollars,
            cell: valueCell(
                valueColumns,
                () => <MissingValue reason={t('values.endedNotValued')} />,
                null,
                (columns) => (
                    <ExpectedPayoutsValue
                        expectedPayouts={columns.expectedPayouts}
                    />
                ),
            ),
            header: t('accounts.column.expectedPayouts'),
            id: AccountColumn.ExpectedPayouts,
            meta: {
                align: DataTableAlign.End,
                cardPriority: DataTableCardPriority.Main,
            },
        },
        {
            accessorFn: ({ account }) =>
                activeValuesOf(valueColumns, account)?.nextPayout.days,
            cell: valueCell(
                valueColumns,
                () => <MissingValue reason={t('values.endedNotValued')} />,
                null,
                (columns) => (
                    <NextPayoutFigure nextPayout={columns.nextPayout} />
                ),
            ),
            header: t('accounts.column.nextPayout'),
            id: AccountColumn.NextPayout,
            meta: {
                align: DataTableAlign.End,
                cardPriority: DataTableCardPriority.Detail,
            },
        },
        {
            accessorFn: (row) =>
                isEndedAccountRow(row.account)
                    ? undefined
                    : row.latestSnapshot?.balanceCents,
            cell: ({ row: { original: row } }) =>
                isEndedAccountRow(row.account) ? (
                    <MissingValue reason={t('accounts.ended')} />
                ) : row.latestSnapshot === null ? (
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
                            {format.date(row.latestSnapshot.asOf)}
                        </div>
                    </>
                ),
            header: t('accounts.column.balance'),
            id: AccountColumn.Balance,
            meta: {
                align: DataTableAlign.End,
                cardPriority: DataTableCardPriority.Detail,
                pending: () => <PendingLines className="w-16" lines={1} />,
            },
        },
        {
            accessorFn: (row) =>
                isEndedAccountRow(row.account) ? undefined : row.cushionCents,
            cell: ({ row: { original: row } }) =>
                isEndedAccountRow(row.account) ? (
                    <MissingValue reason={t('accounts.ended')} />
                ) : row.cushionCents === null ? (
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
            meta: {
                align: DataTableAlign.End,
                cardPriority: DataTableCardPriority.Main,
            },
        },
        {
            accessorFn: ({ account }) => copyGroupNameOf(groupNames, account),
            cell: ({ row: { original: row } }) =>
                copyGroupNameOf(groupNames, row.account) ??
                t('accounts.noCopyGroup'),
            header: t('accounts.column.copyGroup'),
            id: AccountColumn.CopyGroup,
        },
        {
            accessorFn: ({ account }) => account.notes ?? '',
            cell: ({ row: { original: row } }) => row.account.notes,
            header: t('accounts.column.notes'),
            id: AccountColumn.Notes,
            meta: { isShortened: true },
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

function AccountListFilterFields({
    filters,
    onFiltersChange,
    options,
}: {
    filters: AccountListFilters;
    onFiltersChange: (next: AccountListFilters) => void;
    options: FilterOptions;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <>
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
        </>
    );
}

function AccountNameCell({
    externalFirms,
    row,
}: {
    readonly externalFirms: readonly ExternalFirmName[];
    readonly row: AccountListRow;
}) {
    const text = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const { t } = text;
    const { account } = row;
    const status =
        account.archivedAt === null
            ? account.status === AccountStatus.Active
                ? null
                : {
                      label: accountStatusLabel(text, account.status),
                      tone: ACCOUNT_STATUS_TONE[account.status],
                  }
            : {
                  label: t('accounts.archived'),
                  tone: ACCOUNT_STATUS_TONE[AccountStatus.Closed],
              };
    const details = [
        accountStageLabel(accountsText, account.stage),
        accountFirmLabel(accountsText, account, externalFirms),
        accountPlanLabel(account),
        ...(row.isLedgerOnly ? [t('accounts.ledgerOnly')] : []),
    ];
    return (
        <div className="flex min-w-48 flex-col gap-0.5 whitespace-normal">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link
                    className="font-medium underline-offset-4 hover:underline"
                    href={routes.propCalculator.accounts.detail(account.id)}
                    prefetch
                >
                    {account.label}
                </Link>
                {status !== null && (
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                )}
            </span>
            <span className="text-xs font-normal text-muted-foreground">
                {details.join(' · ')}
            </span>
            {account.tags.length > 0 && (
                <span className="line-clamp-1 text-xs font-normal text-muted-foreground">
                    {account.tags.map((tag) => `#${tag}`).join(' ')}
                </span>
            )}
            {row.planIssue !== null && (
                <div className="flex items-start gap-1.5 text-xs font-normal">
                    <WarningNote>
                        {t('accounts.readOnly.badge', {
                            issue: row.planIssue,
                        })}
                    </WarningNote>
                    {row.readOnlyNotice !== null && (
                        <InfoPopover
                            title={t('accounts.readOnly.title', {
                                account: account.label,
                            })}
                        >
                            <p>{row.readOnlyNotice}</p>
                        </InfoPopover>
                    )}
                </div>
            )}
        </div>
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

function activeValuesOf(
    valueColumns: AccountColumnsInput['valueColumns'],
    account: AccountListRow['account'],
): AccountValueColumns | undefined {
    return isActiveAccount(account) ? valueColumns.get(account.id) : undefined;
}

function copyGroupNameOf(
    groupNames: AccountColumnsInput['groupNames'],
    account: AccountListRow['account'],
): string | undefined {
    return account.copyGroupId === null
        ? undefined
        : groupNames.get(account.copyGroupId);
}

function encodeOption(value: string): string {
    return `${OPTION_PREFIX}${value}`;
}

function FirstSteps() {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
                <Link href={routes.propCalculator.accounts.new}>
                    <Plus />
                    {t('accounts.empty.add')}
                </Link>
            </Button>
            <Button asChild variant="outline">
                <Link href={routes.propCalculator.accounts.import}>
                    {t('accounts.empty.import')}
                </Link>
            </Button>
            <Button asChild variant="outline">
                <Link href={routes.propCalculator.accounts.rulebook}>
                    {t('accounts.empty.rulebook')}
                </Link>
            </Button>
        </div>
    );
}

function inactiveReason(
    text: AccountDetailText,
    account: AccountListRow['account'],
): string {
    return account.archivedAt === null
        ? accountStatusLabel(text, account.status)
        : text.t('accounts.archived');
}

function PendingLines({
    className,
    lines,
}: {
    readonly className: string;
    readonly lines: number;
}) {
    return (
        <div>
            <div>
                <SkeletonText className={className} />
            </div>
            {Array.from({ length: lines }, (_, index) => (
                <div className="text-xs" key={index}>
                    <SkeletonText className="w-20" />
                </div>
            ))}
        </div>
    );
}

function valueCell(
    valueColumns: AccountColumnsInput['valueColumns'],
    inactive: (account: AccountListRow['account']) => React.ReactNode,
    computing: React.ReactNode,
    ready: (
        columns: AccountValueColumns,
        account: AccountListRow['account'],
    ) => React.ReactNode,
): DataTableColumn<AccountListRow>['cell'] {
    return ({ row: { original: row } }) => {
        if (!isActiveAccount(row.account)) {
            return (
                <span className="text-muted-foreground">
                    {inactive(row.account)}
                </span>
            );
        }
        const columns = activeValuesOf(valueColumns, row.account);
        return columns === undefined ? computing : ready(columns, row.account);
    };
}
