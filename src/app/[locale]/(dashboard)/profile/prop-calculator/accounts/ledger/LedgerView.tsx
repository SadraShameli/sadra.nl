'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Plus, Receipt, Scale, Wallet } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    AddRecordButton,
    hasListRows,
    isListPending,
    ListQueryStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/DetailParts';
import { useRecordDialog } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/useRecordDialog';
import { GrossOnlyPayoutsNote } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/GrossOnlyPayoutsNote';
import {
    feeKindLabel,
    LEDGER_LIST_INPUT,
    payoutStatusLabel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    ErrorNoticeTitle,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { SampledSentence } from '~/components/SampledText';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import { FilterIsoDateRange } from '~/components/ui/filter-iso-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import InfoPopover from '~/components/ui/info-popover';
import { SkeletonText } from '~/components/ui/skeleton';
import { useSession } from '~/lib/auth/client';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import {
    BankrollTransferKind,
    bankrollTransferKindLabel,
    compareText,
    type ExternalFirmName,
    firmKeyId,
    firmKeyLabel,
    firmReconciliation,
    type FirmReconciliationEntry,
    paidPayoutCash,
    payoutLag,
    type PayoutLag,
    PayoutStatus,
    PortfolioLedger,
    reportedPayoutBasisLabel,
    type SampledEstimate,
    signedFeeCents,
    signedUsdCentsText,
    summarizeCash,
    sumUsdCents,
    type UsdCents,
    usdCents,
    usdCentsText,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    buildLedgerEntries,
    BYTE_ORDER_MARK,
    DEFAULT_LEDGER_FILTERS,
    filterLedgerEntries,
    type LedgerAccount,
    LedgerCashFlow,
    ledgerCashFlow,
    ledgerCsv,
    ledgerCsvFileName,
    type LedgerEntry,
    LedgerEntryFilter,
    ledgerEntryId,
    LedgerEntryKind,
    type LedgerFilters,
} from '~/lib/prop-accounts/csv';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { StatementForm, type StatementRow } from './StatementForm';
import { TransferForm, type TransferRow } from './TransferForm';

enum LedgerColumn {
    Account = 'account',
    Amount = 'amount',
    Date = 'date',
    Entry = 'entry',
    Note = 'note',
}

enum PayoutLagColumn {
    Firm = 'firm',
    RequestToApproval = 'request-to-approval',
    RequestToPaid = 'request-to-paid',
}

enum ReconciliationColumn {
    AsOf = 'as-of',
    Basis = 'basis',
    Difference = 'difference',
    Firm = 'firm',
    Reported = 'reported',
    YourLedger = 'your-ledger',
}

enum TransferColumn {
    Amount = 'amount',
    Date = 'date',
    Kind = 'kind',
    Note = 'note',
}

const NEWEST_ENTRY_FIRST = [{ desc: true, id: LedgerColumn.Date }];

const NEWEST_STATEMENT_FIRST = [{ desc: true, id: ReconciliationColumn.AsOf }];

const NEWEST_TRANSFER_FIRST = [{ desc: true, id: TransferColumn.Date }];

const PENDING_ENTRIES = 10;
const PENDING_FIGURE = '…';
const PENDING_FIRMS = 3;
const PENDING_REFUNDS = '$100';

const CSV_MIME_TYPE = 'text/csv;charset=utf-8';

const ENTRY_FILTERS: ReadonlyMap<string, LedgerEntryFilter> = new Map(
    Object.values(LedgerEntryFilter).map((member) => [member, member]),
);

interface AccountFilterOption {
    readonly label: string;
    readonly value: string;
}

type LedgerText = TextContext<'propAccountPages.ledger'>;

interface PayoutLagRow {
    readonly firm: string;
    readonly key: string;
    readonly requestToApproval: null | SampledEstimate;
    readonly requestToPaid: null | SampledEstimate;
}

export function LedgerView() {
    const text = useText('propAccountPages.ledger');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const session = useSession();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const feesQuery = useQuery(
        api.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    const externalFirms = externalFirmsQuery.data;
    const [filters, setFilters] = useState<LedgerFilters>(
        DEFAULT_LEDGER_FILTERS,
    );
    const [search, setSearch] = useState('');

    const accounts = accountsQuery.data;
    const payouts = payoutsQuery.data;
    const fees = feesQuery.data;
    const userId = session.data?.user.id;
    const payoutLagRows = useMemo(
        () =>
            userId === undefined ||
            accounts === undefined ||
            payouts === undefined ||
            externalFirms === undefined
                ? []
                : payoutLagRowsOf(
                      accountsText,
                      payoutLag(
                          PortfolioLedger.fromRows(userId, {
                              accounts,
                              events: [],
                              fees: [],
                              payouts,
                          }),
                      ),
                      externalFirms,
                  ),
        [accountsText, accounts, externalFirms, payouts, userId],
    );
    const entries = useMemo(
        () =>
            accounts === undefined ||
            payouts === undefined ||
            fees === undefined
                ? []
                : buildLedgerEntries(accounts, payouts, fees),
        [accounts, payouts, fees],
    );
    const visible = useMemo(
        () =>
            filterLedgerEntries(entries, filters).filter((entry) =>
                isEntryMatch(text, accountsText, entry, search),
            ),
        [accountsText, entries, filters, search, text],
    );
    const isLedgerPending =
        accountsQuery.isPending ||
        payoutsQuery.isPending ||
        feesQuery.isPending;
    const accountOptions = useMemo(
        () => accountFilterOptions(text, accounts ?? []),
        [accounts, text],
    );

    function payoutLagSection() {
        if (!isLedgerPending && entries.length === 0) return null;
        const failure =
            session.error?.message ??
            (externalFirms === undefined
                ? externalFirmsQuery.error?.message
                : undefined);
        if (failure !== undefined) {
            return (
                <QueryErrorNotice
                    canRetry
                    message={failure}
                    onRetry={() => void session.refetch()}
                    title={t('payoutLag.loadFailed')}
                />
            );
        }
        const isPending =
            isLedgerPending || externalFirms === undefined || session.isPending;
        if (!isPending && userId === undefined) {
            return (
                <QueryErrorNotice
                    canRetry
                    message={t('payoutLag.noSession')}
                    onRetry={() => void session.refetch()}
                    title={t('payoutLag.loadFailed')}
                />
            );
        }
        return <PayoutLagCard isLoading={isPending} rows={payoutLagRows} />;
    }

    function payoutsAndFeesBody() {
        const failed = [accountsQuery, payoutsQuery, feesQuery].find(
            (query) => query.isError && query.data === undefined,
        );
        if (failed?.error) {
            return <QueryErrorNotice query={failed} title={t('loadFailed')} />;
        }
        if (!isLedgerPending && entries.length === 0) {
            return (
                <EmptyState
                    action={
                        <Button asChild>
                            {accounts?.length === 0 ? (
                                <Link href={routes.propCalculator.accounts.new}>
                                    <Plus />
                                    {t('addAccount')}
                                </Link>
                            ) : (
                                <Link
                                    href={routes.propCalculator.accounts.index}
                                >
                                    <Wallet />
                                    {t('openAccounts')}
                                </Link>
                            )}
                        </Button>
                    }
                    description={t(
                        accounts?.length === 0
                            ? 'emptyWithoutAccounts'
                            : 'emptyDescription',
                    )}
                    icon={Receipt}
                    title={t('emptyTitle')}
                />
            );
        }

        return (
            <>
                {externalFirmsQuery.isError && externalFirms === undefined && (
                    <QueryErrorNotice
                        consequence={t('export.paused')}
                        query={externalFirmsQuery}
                        title={ErrorNoticeTitle.Firms}
                    />
                )}
                <LedgerTotals entries={visible} isLoading={isLedgerPending} />
                <LedgerTable
                    accountOptions={accountOptions}
                    entries={visible}
                    filters={filters}
                    isLoading={isLedgerPending}
                    onFiltersChange={setFilters}
                    onSearchChange={setSearch}
                    search={search}
                />
            </>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <section
                aria-labelledby="prop-ledger-heading"
                className="app-prop-accounts__ledger-list"
            >
                <ToolPanel
                    actions={
                        (isLedgerPending || entries.length > 0) && (
                            <>
                                <Button
                                    className="max-md:min-w-42"
                                    disabled={
                                        visible.length === 0 ||
                                        externalFirms === undefined
                                    }
                                    onClick={() => {
                                        if (externalFirms === undefined) return;
                                        const today = localIsoDate(new Date());
                                        downloadCsv(
                                            ledgerCsv(visible, externalFirms),
                                            ledgerCsvFileName(today),
                                        );
                                    }}
                                    type="button"
                                    variant="outline"
                                >
                                    <Download />
                                    {t('export.button', {
                                        count: visible.length,
                                        rows: isLedgerPending
                                            ? PENDING_FIGURE
                                            : String(visible.length),
                                    })}
                                </Button>
                                <InfoPopover title={t('export.title')}>
                                    {t('export.info')}
                                </InfoPopover>
                            </>
                        )
                    }
                    contentClassName="gap-4"
                    title={t('filters.entry.all')}
                    titleId="prop-ledger-heading"
                >
                    <StaleDataNotice
                        queries={[
                            accountsQuery,
                            payoutsQuery,
                            feesQuery,
                            externalFirmsQuery,
                        ]}
                        subject="ledger"
                    />
                    {payoutsAndFeesBody()}
                </ToolPanel>
            </section>
            {payoutLagSection()}
            <DepositsWithdrawalsSection />
            <FirmReconciliationSection externalFirms={externalFirms ?? []} />
        </div>
    );
}

function accountFilterOptions(
    text: LedgerText,
    accounts: readonly LedgerAccount[],
): readonly AccountFilterOption[] {
    return accounts
        .map((account) => ({
            label: accountName(text, account),
            value: account.id,
        }))
        .toSorted((first, second) => compareText(first.label, second.label));
}

function accountName({ t }: LedgerText, account: LedgerAccount): string {
    return account.archivedAt === null
        ? account.label
        : t('archivedAccount', { label: account.label });
}

function cashFlowText({ t }: LedgerText, entry: LedgerEntry): string {
    const flow = ledgerCashFlow(entry);
    const isRefused =
        flow === LedgerCashFlow.None &&
        entry.kind === LedgerEntryKind.Payout &&
        isPayoutRefused(entry.payout.status);
    return t(`cashFlow.${isRefused ? 'never' : flow}`);
}

function DepositsWithdrawalsSection() {
    const { format, t } = useText('propAccountPages.ledger');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const transfersQuery = useQuery(
        api.propAccounts.bankroll.list.queryOptions(),
    );
    const today = useTodayIsoDate();
    const dialog = useRecordDialog<TransferRow>();
    const remove = useMutation(
        api.propAccounts.bankroll.remove.mutationOptions({
            onError: (error) => {
                toast.error(error.message);
            },
            onSuccess: () => {
                toast.success(t('transfer.deleted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const rows = transfersQuery.data;
    const isEmpty = rows?.length === 0;
    const addButton = (
        <AddRecordButton
            isDisabled={transfersQuery.isError}
            label={t('transfer.add')}
            onAdd={dialog.startAdding}
            variant={isEmpty ? 'default' : 'outline'}
        />
    );
    return (
        <section aria-labelledby="prop-bankroll-heading">
            <ToolPanel
                actions={isEmpty ? undefined : addButton}
                contentClassName="gap-4"
                description={t('transfer.description')}
                title={t('transfer.title')}
                titleId="prop-bankroll-heading"
            >
                <ListQueryStatus
                    query={transfersQuery}
                    subject="deposits and withdrawals"
                />
                {isEmpty && (
                    <EmptyState
                        action={addButton}
                        icon={THING_ICON[Thing.Transfer]}
                        title={t('transfer.emptyTitle')}
                    />
                )}
                {hasListRows(transfersQuery) && (
                    <DataTable
                        columns={[
                            {
                                accessorFn: (row) => row.occurredOn,
                                cell: ({ row: { original: row } }) =>
                                    format.date(row.occurredOn),
                                header: t('transfer.date'),
                                id: TransferColumn.Date,
                                meta: {
                                    isRowHeader: true,
                                    kind: DataTableColumnKind.Date,
                                },
                            },
                            {
                                accessorFn: (row) =>
                                    bankrollTransferKindLabel(
                                        accountsText,
                                        row.kind,
                                    ),
                                cell: ({ row: { original: row } }) => (
                                    <>
                                        {bankrollTransferKindLabel(
                                            accountsText,
                                            row.kind,
                                        )}
                                    </>
                                ),
                                header: t('transfer.kind'),
                                id: TransferColumn.Kind,
                            },
                            {
                                accessorFn: signedTransferCents,
                                cell: ({ row: { original: row } }) => (
                                    <>
                                        {signedUsdCentsText(
                                            format,
                                            signedTransferCents(row),
                                        )}
                                    </>
                                ),
                                header: t('transfer.amount'),
                                id: TransferColumn.Amount,
                                meta: { kind: DataTableColumnKind.Number },
                            },
                            {
                                accessorFn: (row) => row.note ?? '',
                                cell: ({ row: { original: row } }) => (
                                    <NoteText note={row.note} />
                                ),
                                header: t('transfer.note'),
                                id: TransferColumn.Note,
                                meta: { isLongText: true },
                            },
                            rowActionsColumn<TransferRow>({
                                actionsOf: (row) => [
                                    editRowAction(() => {
                                        dialog.startEditing(row);
                                    }),
                                    deleteRowAction({
                                        description: t(
                                            'transfer.deleteDescription',
                                        ),
                                        onDelete: () => {
                                            remove.mutate({ id: row.id });
                                        },
                                        title: t('transfer.deleteTitle', {
                                            amount: usdCentsText(
                                                format,
                                                row.amountCents,
                                            ),
                                            date: format.date(row.occurredOn),
                                            kind: row.kind,
                                        }),
                                    }),
                                ],
                                isPendingOf: (row) =>
                                    remove.isPending &&
                                    remove.variables.id === row.id,
                                labelOf: (row) =>
                                    t('transfer.row', {
                                        date: format.date(row.occurredOn),
                                        kind: bankrollTransferKindLabel(
                                            accountsText,
                                            row.kind,
                                        ),
                                    }),
                            }),
                        ]}
                        data={[...(rows ?? [])]}
                        initialSorting={NEWEST_TRANSFER_FIRST}
                        isLoading={isListPending(transfersQuery)}
                        rowId={(row) => row.id}
                        searchSubject={DataTableSubject.Transfers}
                    />
                )}
                {hasListRows(transfersQuery) && (
                    <TransferTotals rows={rows ?? null} />
                )}
                <Dialog onOpenChange={dialog.onOpenChange} open={dialog.isOpen}>
                    {dialog.isOpen && (
                        <TransferForm
                            editing={dialog.editing}
                            onDone={dialog.close}
                            today={today}
                        />
                    )}
                </Dialog>
            </ToolPanel>
        </section>
    );
}

function describeEntry(accountsText: AccountsText, entry: LedgerEntry): string {
    switch (entry.kind) {
        case LedgerEntryKind.Fee: {
            return feeKindLabel(accountsText, entry.fee.kind);
        }
        case LedgerEntryKind.Payout: {
            return payoutStatusLabel(accountsText, entry.payout.status);
        }
    }
}

function downloadCsv(text: string, fileName: string): void {
    const blob = new Blob([BYTE_ORDER_MARK, text], { type: CSV_MIME_TYPE });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 0);
}

function EntryAmount({ entry }: { entry: LedgerEntry }) {
    const { format, t } = useText('propAccountPages.ledger');
    if (entry.kind === LedgerEntryKind.Fee) {
        return <>{signedUsdCentsText(format, ledgerFeeCashCents(entry.fee))}</>;
    }
    const { grossCents, netCents, status } = entry.payout;
    const gross = t('grossAmount', {
        amount: usdCentsText(format, grossCents),
    });
    if (isPayoutRefused(status)) return <>{gross}</>;
    const cash = paidPayoutCash(entry.payout);
    const lead =
        cash === null
            ? netCents === null
                ? gross
                : t('expectedAmount', {
                      amount: usdCentsText(format, netCents),
                  })
            : cash.grossOnly
              ? `+${gross}`
              : t('receivedAmount', {
                    amount: signedUsdCentsText(format, cash.cents),
                });
    return (
        <>
            <div>{lead}</div>
            <div className="text-xs text-muted-foreground">
                {netCents === null ? t('netNotEntered') : gross}
            </div>
        </>
    );
}

function entryAmountCents(entry: LedgerEntry): number {
    if (entry.kind === LedgerEntryKind.Fee) {
        return ledgerFeeCashCents(entry.fee);
    }
    const { grossCents, netCents, status } = entry.payout;
    return isPayoutRefused(status) ? grossCents : (netCents ?? grossCents);
}

function EntryKind({ entry }: { entry: LedgerEntry }) {
    const { format, t } = useText('propAccountPages.ledger');
    const accountsText = useText('propAccounts');
    const approvedOn =
        entry.kind === LedgerEntryKind.Payout ? entry.payout.approvedOn : null;
    return (
        <>
            <div>{describeEntry(accountsText, entry)}</div>
            {approvedOn !== null && (
                <div className="text-xs whitespace-nowrap text-muted-foreground">
                    {t('approvedOn', { date: format.date(approvedOn) })}
                </div>
            )}
        </>
    );
}

function entryNote(entry: LedgerEntry): null | string {
    return entry.kind === LedgerEntryKind.Fee
        ? entry.fee.note
        : entry.payout.note;
}

function FirmReconciliationSection({
    externalFirms,
}: {
    readonly externalFirms: readonly ExternalFirmName[];
}) {
    const { format, t } = useText('propAccountPages.ledger');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const session = useSession();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const statementsQuery = useQuery(
        api.propAccounts.firmStatement.list.queryOptions(),
    );
    const queryClient = useQueryClient();
    const today = useTodayIsoDate();
    const dialog = useRecordDialog<StatementRow>();
    const remove = useMutation(
        api.propAccounts.firmStatement.remove.mutationOptions({
            onError: (error) => {
                toast.error(error.message);
            },
            onSuccess: () => {
                toast.success(t('statement.deleted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const statementById = new Map(
        (statementsQuery.data ?? []).map((row) => [row.id, row]),
    );

    const entries = useMemo(() => {
        const userId = session.data?.user.id;
        if (
            userId === undefined ||
            accountsQuery.data === undefined ||
            payoutsQuery.data === undefined ||
            statementsQuery.data === undefined
        ) {
            return null;
        }
        const ledger = PortfolioLedger.fromRows(userId, {
            accounts: accountsQuery.data,
            events: [],
            fees: [],
            firmStatements: statementsQuery.data,
            payouts: payoutsQuery.data,
        });
        return firmReconciliation(ledger);
    }, [
        accountsQuery.data,
        payoutsQuery.data,
        session.data?.user.id,
        statementsQuery.data,
    ]);
    const isPending =
        entries === null &&
        (session.isPending || session.data !== null) &&
        [accountsQuery, payoutsQuery, statementsQuery].every(
            (query) => query.error === null,
        );

    const isEmpty = statementsQuery.data?.length === 0;
    const addButton = (
        <AddRecordButton
            isDisabled={statementsQuery.isError}
            label={t('statement.add')}
            onAdd={dialog.startAdding}
            variant={isEmpty ? 'default' : 'outline'}
        />
    );

    return (
        <section aria-labelledby="prop-reconciliation-heading">
            <ToolPanel
                actions={isEmpty ? undefined : addButton}
                contentClassName="gap-4"
                description={t('statement.description')}
                title={t('statement.title')}
                titleId="prop-reconciliation-heading"
            >
                {!accountsQuery.isError && (
                    <ListQueryStatus query={accountsQuery} subject="accounts" />
                )}
                {!payoutsQuery.isError && (
                    <ListQueryStatus query={payoutsQuery} subject="payouts" />
                )}
                {[accountsQuery, payoutsQuery].some(
                    (query) => query.isError && query.data === undefined,
                ) && (
                    <p className="m-0 text-sm text-muted-foreground">
                        {t('statement.comparisonWaits')}
                    </p>
                )}
                <ListQueryStatus
                    query={statementsQuery}
                    subject="firm statements"
                />
                {isEmpty && (
                    <EmptyState
                        action={addButton}
                        icon={Scale}
                        title={t('statement.emptyTitle')}
                    />
                )}
                {(isPending || (entries !== null && entries.length > 0)) && (
                    <DataTable
                        columns={[
                            {
                                accessorFn: (entry) =>
                                    firmKeyLabel(
                                        accountsText,
                                        entry.firmKey,
                                        externalFirms,
                                    ),
                                cell: ({ row: { original: entry } }) =>
                                    firmKeyLabel(
                                        accountsText,
                                        entry.firmKey,
                                        externalFirms,
                                    ),
                                header: t('statement.firm'),
                                id: ReconciliationColumn.Firm,
                                meta: { isRowHeader: true },
                            },
                            {
                                accessorFn: (entry) => entry.asOf,
                                cell: ({ row: { original: entry } }) =>
                                    format.date(entry.asOf),
                                header: t('statement.asOf'),
                                id: ReconciliationColumn.AsOf,
                                meta: { kind: DataTableColumnKind.Date },
                            },
                            {
                                accessorFn: (entry) =>
                                    reportedPayoutBasisLabel(
                                        accountsText,
                                        entry.basis,
                                    ),
                                cell: ({ row: { original: entry } }) =>
                                    reportedPayoutBasisLabel(
                                        accountsText,
                                        entry.basis,
                                    ),
                                header: t('statement.basis'),
                                id: ReconciliationColumn.Basis,
                            },
                            {
                                accessorFn: (entry) =>
                                    entry.reportedPayoutCents,
                                cell: ({ row: { original: entry } }) => (
                                    <>
                                        {usdCentsText(
                                            format,
                                            entry.reportedPayoutCents,
                                        )}
                                        {entry.decreasedFromPrevious && (
                                            <div className="text-xs">
                                                {t('statement.down')}
                                            </div>
                                        )}
                                    </>
                                ),
                                header: t('statement.reported'),
                                id: ReconciliationColumn.Reported,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            {
                                accessorFn: (entry) => entry.ledgerPaidCents,
                                cell: ({ row: { original: entry } }) => (
                                    <>
                                        {usdCentsText(
                                            format,
                                            entry.ledgerPaidCents,
                                        )}
                                        {entry.grossOnlyCount > 0 && (
                                            <div className="text-xs text-muted-foreground">
                                                {t('statement.paidWithoutNet', {
                                                    payouts: String(
                                                        entry.grossOnlyCount,
                                                    ),
                                                })}
                                            </div>
                                        )}
                                    </>
                                ),
                                header: t('statement.yourLedger'),
                                id: ReconciliationColumn.YourLedger,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            {
                                accessorFn: (entry) => entry.differenceCents,
                                cell: ({ row: { original: entry } }) => (
                                    <div>
                                        {usdCentsText(
                                            format,
                                            usdCents(entry.differenceCents),
                                        )}
                                        {!entry.withinTolerance && (
                                            <div className="text-xs">
                                                {t(
                                                    'statement.outsideTolerance',
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ),
                                header: t('statement.difference'),
                                id: ReconciliationColumn.Difference,
                                meta: {
                                    cardPriority: DataTableCardPriority.Main,
                                    kind: DataTableColumnKind.Number,
                                },
                            },
                            rowActionsColumn<FirmReconciliationEntry>({
                                actionsOf: (entry) => {
                                    const stored = statementById.get(entry.id);
                                    return [
                                        ...(stored === undefined
                                            ? []
                                            : [
                                                  editRowAction(() => {
                                                      dialog.startEditing(
                                                          stored,
                                                      );
                                                  }),
                                              ]),
                                        deleteRowAction({
                                            description: t(
                                                'statement.deleteDescription',
                                            ),
                                            onDelete: () => {
                                                remove.mutate({
                                                    id: entry.id,
                                                });
                                            },
                                            title: t('statement.deleteTitle', {
                                                date: format.date(entry.asOf),
                                                firm: firmKeyLabel(
                                                    accountsText,
                                                    entry.firmKey,
                                                    externalFirms,
                                                ),
                                            }),
                                        }),
                                    ];
                                },
                                isPendingOf: (entry) =>
                                    remove.isPending &&
                                    remove.variables.id === entry.id,
                                labelOf: (entry) =>
                                    t('statement.row', {
                                        date: format.date(entry.asOf),
                                        firm: firmKeyLabel(
                                            accountsText,
                                            entry.firmKey,
                                            externalFirms,
                                        ),
                                    }),
                            }),
                        ]}
                        data={[...(entries ?? [])]}
                        initialSorting={NEWEST_STATEMENT_FIRST}
                        isLoading={isPending}
                        rowId={(entry) => entry.id}
                        searchSubject={DataTableSubject.Totals}
                    />
                )}
                <Dialog onOpenChange={dialog.onOpenChange} open={dialog.isOpen}>
                    {dialog.isOpen && (
                        <StatementForm
                            editing={dialog.editing}
                            externalFirms={externalFirms}
                            onDone={dialog.close}
                            today={today}
                        />
                    )}
                </Dialog>
            </ToolPanel>
        </section>
    );
}

function isEntryMatch(
    text: LedgerText,
    accountsText: AccountsText,
    entry: LedgerEntry,
    search: string,
): boolean {
    const needle = search.trim().toLocaleLowerCase();
    return [
        entry.account === null
            ? text.t('deletedAccount')
            : accountName(text, entry.account),
        describeEntry(accountsText, entry),
        cashFlowText(text, entry),
        entryNote(entry) ?? '',
    ].some((shown) => shown.toLocaleLowerCase().includes(needle));
}

function isLedgerFiltered(filters: LedgerFilters): boolean {
    return (
        filters.accountId !== DEFAULT_LEDGER_FILTERS.accountId ||
        filters.entries !== DEFAULT_LEDGER_FILTERS.entries ||
        filters.from !== DEFAULT_LEDGER_FILTERS.from ||
        filters.to !== DEFAULT_LEDGER_FILTERS.to
    );
}

function isPayoutRefused(status: PayoutStatus): boolean {
    return status === PayoutStatus.Cancelled || status === PayoutStatus.Denied;
}

function LagFigure({ estimate }: { estimate: null | SampledEstimate }) {
    const { format, t } = useText('propAccountPages.ledger');
    if (estimate === null) {
        return <MissingValue reason={t('payoutLag.noDates')} />;
    }
    const days = format.number(estimate.value, 1);
    const sample = { count: estimate.n, payouts: String(estimate.n) };
    return (
        <>
            <div>
                {estimate.value === 0
                    ? t('payoutLag.sameDay')
                    : t('payoutLag.days', { days })}
            </div>
            <div className="text-xs text-muted-foreground">
                {estimate.standardError === null || estimate.standardError === 0
                    ? t('payoutLag.sample', sample)
                    : t('payoutLag.sampleWithError', {
                          ...sample,
                          error: format.number(estimate.standardError, 1),
                      })}
            </div>
        </>
    );
}

function ledgerColumns(
    text: LedgerText,
    accountsText: AccountsText,
): DataTableColumn<LedgerEntry>[] {
    const { format, t } = text;
    return [
        {
            accessorFn: (entry) => entry.on,
            cell: ({ row: { original: entry } }) => format.date(entry.on),
            header: t('columns.date'),
            id: LedgerColumn.Date,
            meta: { isRowHeader: true, kind: DataTableColumnKind.Date },
        },
        {
            accessorFn: entryAmountCents,
            cell: ({ row: { original: entry } }) => (
                <EntryAmount entry={entry} />
            ),
            header: t('columns.amount'),
            id: LedgerColumn.Amount,
            meta: {
                cardPriority: DataTableCardPriority.Main,
                kind: DataTableColumnKind.Number,
            },
        },
        {
            accessorFn: (entry) => describeEntry(accountsText, entry),
            cell: ({ row: { original: entry } }) => <EntryKind entry={entry} />,
            header: t('columns.entry'),
            id: LedgerColumn.Entry,
            meta: { cardPriority: DataTableCardPriority.Main },
        },
        {
            accessorFn: (entry) =>
                entry.account === null
                    ? undefined
                    : accountName(text, entry.account),
            cell: ({ row: { original: entry } }) =>
                entry.account === null ? (
                    <span className="text-muted-foreground">
                        {t('deletedAccount')}
                    </span>
                ) : (
                    accountName(text, entry.account)
                ),
            header: t('columns.account'),
            id: LedgerColumn.Account,
            meta: { cardPriority: DataTableCardPriority.Main },
        },
        {
            accessorFn: (entry) => entryNote(entry) ?? '',
            cell: ({ row: { original: entry } }) => (
                <NoteText note={entryNote(entry)} />
            ),
            header: t('columns.note'),
            id: LedgerColumn.Note,
            meta: { isLongText: true },
        },
    ];
}

function ledgerFeeCashCents(
    fee: Parameters<typeof signedFeeCents>[0],
): UsdCents {
    return usdCents(0 - signedFeeCents(fee));
}

function LedgerFilterFields({
    accountOptions,
    filters,
    onChange,
}: {
    accountOptions: readonly AccountFilterOption[];
    filters: LedgerFilters;
    onChange: (next: LedgerFilters) => void;
}) {
    const { t } = useText('propAccountPages.ledger');
    return (
        <>
            <FilterSelect
                label={t('filters.account')}
                onValueChange={(value) => {
                    if (value === undefined) {
                        onChange({ ...filters, accountId: null });
                        return;
                    }
                    onChange({ ...filters, accountId: value });
                }}
                options={accountOptions}
                placeholder={t('filters.allAccounts')}
                value={filters.accountId ?? undefined}
            />
            <FilterSelect
                label={t('filters.entries')}
                onValueChange={(value) => {
                    const entries =
                        value === undefined
                            ? LedgerEntryFilter.All
                            : ENTRY_FILTERS.get(value);
                    if (entries !== undefined) {
                        onChange({ ...filters, entries });
                    }
                }}
                options={Object.values(LedgerEntryFilter)
                    .filter((member) => member !== LedgerEntryFilter.All)
                    .map((member) => ({
                        label: t(`filters.entry.${member}`),
                        value: member,
                    }))}
                placeholder={t('filters.entry.all')}
                value={
                    filters.entries === LedgerEntryFilter.All
                        ? undefined
                        : filters.entries
                }
            />
            <FilterIsoDateRange
                label={t('filters.date')}
                onChange={(range) => {
                    onChange({ ...filters, from: range.from, to: range.to });
                }}
                placeholder={t('filters.anyDate')}
                value={{ from: filters.from, to: filters.to }}
            />
        </>
    );
}

function LedgerTable({
    accountOptions,
    entries,
    filters,
    isLoading,
    onFiltersChange,
    onSearchChange,
    search,
}: {
    readonly accountOptions: readonly AccountFilterOption[];
    readonly entries: readonly LedgerEntry[];
    readonly filters: LedgerFilters;
    readonly isLoading: boolean;
    readonly onFiltersChange: (next: LedgerFilters) => void;
    readonly onSearchChange: (next: string) => void;
    readonly search: string;
}) {
    const text = useText('propAccountPages.ledger');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const columns = useMemo(
        () => ledgerColumns(text, accountsText),
        [accountsText, text],
    );
    return (
        <DataTable
            columns={columns}
            data={[...entries]}
            emptyState={<EmptyState title={t('noMatchTitle')} />}
            hasExternalFilters={isLedgerFiltered(filters)}
            headerActions={
                <LedgerFilterFields
                    accountOptions={accountOptions}
                    filters={filters}
                    onChange={onFiltersChange}
                />
            }
            initialSorting={NEWEST_ENTRY_FIRST}
            isLoading={isLoading}
            onResetFilters={() => {
                onFiltersChange(DEFAULT_LEDGER_FILTERS);
            }}
            rowId={(entry) => `${entry.kind}-${ledgerEntryId(entry)}`}
            search={{ onChange: onSearchChange, value: search }}
            searchSubject={DataTableSubject.Entries}
            skeletonRows={PENDING_ENTRIES}
        />
    );
}

function LedgerTotals({
    entries,
    isLoading,
}: {
    readonly entries: readonly LedgerEntry[];
    readonly isLoading: boolean;
}) {
    const { format, t } = useText('propAccountPages.ledger');
    const cash = useMemo(
        () =>
            summarizeCash(
                entries.flatMap((entry) =>
                    entry.kind === LedgerEntryKind.Fee ? [entry.fee] : [],
                ),
                entries.flatMap((entry) =>
                    entry.kind === LedgerEntryKind.Payout ? [entry.payout] : [],
                ),
            ),
        [entries],
    );
    return (
        <div className="flex flex-col gap-2">
            <StatStrip
                isLoading={isLoading}
                items={[
                    {
                        caption: t('totals.paidPayouts', {
                            count: cash.paidPayouts,
                            payouts: String(cash.paidPayouts),
                        }),
                        id: 'payouts',
                        label: t('totals.payouts'),
                        value: usdCentsText(format, cash.payouts),
                    },
                    {
                        caption:
                            isLoading || cash.refunds !== 0
                                ? t('totals.refunds', {
                                      refunds: usdCentsText(
                                          format,
                                          cash.refunds,
                                      ),
                                  })
                                : undefined,
                        id: 'spend',
                        label: t('totals.spend'),
                        pendingCaption: (
                            <SampledSentence
                                write={(sampled) =>
                                    t('totals.refunds', {
                                        refunds: sampled(PENDING_REFUNDS),
                                    })
                                }
                            />
                        ),
                        value: usdCentsText(format, cash.spend),
                    },
                    {
                        caption: t('totals.rows'),
                        id: 'net',
                        label: t('totals.net'),
                        value: usdCentsText(format, cash.net),
                    },
                ]}
            />
            <GrossOnlyPayoutsNote count={cash.grossOnlyPayouts} />
        </div>
    );
}

function NoteText({ note }: { readonly note: null | string }) {
    if (note === null || note === '') return <MissingValue />;
    return (
        <span className="whitespace-pre-line text-muted-foreground">
            {note}
        </span>
    );
}

function PayoutLagCard({
    isLoading,
    rows,
}: {
    readonly isLoading: boolean;
    readonly rows: readonly PayoutLagRow[];
}) {
    const { t } = useText('propAccountPages.ledger');
    if (!isLoading && rows.length === 0) return null;
    return (
        <ToolPanel
            description={t('payoutLag.description')}
            title={t('payoutLag.title')}
        >
            <DataTable
                columns={[
                    {
                        accessorFn: (row) => row.firm,
                        header: t('payoutLag.firm'),
                        id: PayoutLagColumn.Firm,
                        meta: { isRowHeader: true },
                    },
                    {
                        accessorFn: (row) => row.requestToApproval?.value,
                        cell: ({ row }) => (
                            <LagFigure
                                estimate={row.original.requestToApproval}
                            />
                        ),
                        header: t('payoutLag.requestToApproval'),
                        id: PayoutLagColumn.RequestToApproval,
                        meta: { kind: DataTableColumnKind.Number },
                    },
                    {
                        accessorFn: (row) => row.requestToPaid?.value,
                        cell: ({ row }) => (
                            <LagFigure estimate={row.original.requestToPaid} />
                        ),
                        header: t('payoutLag.requestToPaid'),
                        id: PayoutLagColumn.RequestToPaid,
                        meta: { kind: DataTableColumnKind.Number },
                    },
                ]}
                data={[...rows]}
                isLoading={isLoading}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
                searchSubject={DataTableSubject.Firms}
                skeletonRows={PENDING_FIRMS}
            />
        </ToolPanel>
    );
}

function payoutLagRowsOf(
    accountsText: AccountsText,
    lag: PayoutLag,
    externalFirms: readonly ExternalFirmName[],
): readonly PayoutLagRow[] {
    return lag.perFirm
        .filter(
            (entry) =>
                entry.requestToApproval !== null ||
                entry.requestToPaid !== null,
        )
        .map((entry) => ({
            firm: firmKeyLabel(accountsText, entry.firmKey, externalFirms),
            key: firmKeyId(entry.firmKey),
            requestToApproval: entry.requestToApproval,
            requestToPaid: entry.requestToPaid,
        }));
}

function signedTransferCents({
    amountCents,
    kind,
}: Pick<TransferRow, 'amountCents' | 'kind'>): UsdCents {
    return usdCents(
        kind === BankrollTransferKind.Withdrawal
            ? 0 - amountCents
            : amountCents,
    );
}

function TransferTotals({
    rows,
}: {
    readonly rows: null | readonly TransferRow[];
}) {
    const { format, t } = useText('propAccountPages.ledger');
    const totalOf = (kind: BankrollTransferKind) =>
        sumUsdCents(
            (rows ?? [])
                .filter((row) => row.kind === kind)
                .map(signedTransferCents),
        );
    const deposited = totalOf(BankrollTransferKind.Deposit);
    const withdrawn = totalOf(BankrollTransferKind.Withdrawal);
    return (
        <p className="m-0 text-sm text-muted-foreground tabular-nums">
            {rows === null ? (
                <SkeletonText className="w-64" />
            ) : (
                t('transfer.totals', {
                    deposited: signedUsdCentsText(format, deposited),
                    total: signedUsdCentsText(
                        format,
                        sumUsdCents([deposited, withdrawn]),
                    ),
                    withdrawn: signedUsdCentsText(format, withdrawn),
                })
            )}
        </p>
    );
}
