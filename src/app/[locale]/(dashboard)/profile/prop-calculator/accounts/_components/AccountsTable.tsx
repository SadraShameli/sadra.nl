'use client';

import { useQuery } from '@tanstack/react-query';
import {
    Archive,
    ArchiveRestore,
    ExternalLink,
    Pencil,
    Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';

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
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
} from '~/components/ui/data-table';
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
    accountPlanLabel,
    accountStatusLabel,
    accountTagOptions,
    buildAccountListRows,
    DEFAULT_ACCOUNT_LIST_FILTERS,
    filterAccountRows,
    hasActiveAccountFilters,
    orderAccountRows,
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

const PENDING_ACCOUNTS = 5;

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

const HIGHEST_EXPECTED_PAYOUTS_FIRST = [
    { desc: true, id: AccountColumn.ExpectedPayouts },
];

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

    const isComputing = hasPendingValues(values);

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
        () => orderAccountRows(format, filterAccountRows(rows, filters)),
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
                {values.notice !== null && (
                    <QueryErrorNotice
                        message={values.notice}
                        title={ErrorNoticeTitle.Values}
                    />
                )}
                <DataTable
                    areFiltersPermanent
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
                        <AccountListFilterFields
                            filters={filters}
                            onFiltersChange={setFilters}
                            options={filterOptions}
                        />
                    }
                    initialSorting={HIGHEST_EXPECTED_PAYOUTS_FIRST}
                    isLoading={isPending}
                    onResetFilters={() => {
                        setFilters(DEFAULT_ACCOUNT_LIST_FILTERS);
                    }}
                    rowId={(row) => row.account.id}
                    skeletonRows={PENDING_ACCOUNTS}
                    tableClassName="[&_tbody_th]:align-top [&_td]:align-top"
                />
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
            accessorFn: ({ account }) =>
                [account.label, ...account.tags, account.notes ?? ''].join(' '),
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
            sortFn: (left, right) =>
                format.collator.compare(
                    left.original.account.label,
                    right.original.account.label,
                ),
        },
        {
            accessorFn: ({ account }) =>
                `${accountFirmLabel(accountsText, account, externalFirms)} ${accountPlanLabel(account)}`,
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
            meta: { pending: () => <PendingLines lines={1} /> },
        },
        {
            accessorFn: ({ account }) =>
                accountStageLabel(accountsText, account.stage),
            cell: ({ row: { original: row } }) =>
                accountStageLabel(accountsText, row.account.stage),
            header: t('accounts.column.stage'),
            id: AccountColumn.Stage,
        },
        {
            accessorFn: ({ account }) =>
                accountStatusLabel(text, account.status),
            cell: ({ row: { original: row } }) =>
                accountStatusLabel(text, row.account.status),
            header: t('accounts.column.status'),
            id: AccountColumn.Status,
        },
        {
            accessorFn: ({ account }) =>
                activeValuesOf(valueColumns, account)?.action.text,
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
            accessorFn: (row) => row.expectedValueDollars,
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
            meta: {
                align: DataTableAlign.End,
                pending: () => <PendingLines lines={2} />,
            },
        },
        {
            accessorFn: ({ account }) =>
                activeValuesOf(valueColumns, account)?.nextPayout.days,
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
            meta: {
                align: DataTableAlign.End,
                pending: () => <PendingLines lines={1} />,
            },
        },
        {
            accessorFn: (row) => row.latestSnapshot?.balanceCents,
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
            meta: {
                align: DataTableAlign.End,
                pending: () => <PendingLines lines={1} />,
            },
        },
        {
            accessorFn: (row) => row.cushionCents,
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
            accessorFn: ({ account }) => copyGroupNameOf(groupNames, account),
            cell: ({ row: { original: row } }) =>
                copyGroupNameOf(groupNames, row.account) ??
                t('accounts.noCopyGroup'),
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
            <FilterToggle
                isPressed={filters.includeArchived}
                label={t('accounts.filter.showArchived')}
                onPressedChange={(pressed) => {
                    onFiltersChange({ ...filters, includeArchived: pressed });
                }}
            />
        </>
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

function inactiveReason(
    text: AccountDetailText,
    account: AccountListRow['account'],
): string {
    return account.archivedAt === null
        ? accountStatusLabel(text, account.status)
        : text.t('accounts.archived');
}

function PendingLines({ lines }: { readonly lines: number }) {
    return (
        <div>
            <div>
                <SkeletonText className="w-20" />
            </div>
            {Array.from({ length: lines }, (_, index) => (
                <div className="text-xs" key={index}>
                    <SkeletonText className="w-24" />
                </div>
            ))}
        </div>
    );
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
        const columns = activeValuesOf(valueColumns, row.account);
        return columns === undefined ? computing : ready(columns);
    };
}
