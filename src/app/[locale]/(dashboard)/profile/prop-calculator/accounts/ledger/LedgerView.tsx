'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Receipt, Wallet } from 'lucide-react';
import { type ReactNode, useId, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    AddRecordButton,
    hasListRows,
    isListPending,
    ListQueryStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/DetailParts';
import {
    nullIfBlank,
    parsedOrIssues,
    UNSET_SELECT_VALUE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/formParsing';
import { useRecordDialog } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/useRecordDialog';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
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
import {
    firmColumnsFromSelectValue,
    firmSelectOptions,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rounds/roundsModel';
import { DetailList } from '~/components/DetailList';
import { FormDialog } from '~/components/FormDialog';
import { PanelSubheading } from '~/components/PanelSubheading';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { MoneyInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { FilterIsoDateRange } from '~/components/ui/filter-iso-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import InfoPopover from '~/components/ui/info-popover';
import { Input } from '~/components/ui/input';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useSession } from '~/lib/auth/client';
import { errorText } from '~/lib/i18n/ErrorText';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';
import {
    BankrollTransferKind,
    bankrollTransferKindLabel,
    compareText,
    EntryTextKind,
    type ExternalFirmName,
    firmColumnsOf,
    firmKeyId,
    firmKeyLabel,
    firmKeyOf,
    firmReconciliation,
    type FirmReconciliationEntry,
    parseMoneyText,
    payoutLag,
    type PayoutLag,
    PayoutStatus,
    PortfolioLedger,
    ReportedPayoutBasis,
    reportedPayoutBasisLabel,
    type SampledEstimate,
    signedFeeCents,
    signedUsdCentsText,
    summarizeCash,
    type UsdCents,
    usdCents,
    usdCentsText,
    usdCentsToText,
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
import {
    bankrollTransferCreateSchema,
    firmStatementCreateSchema,
    firmStatementUpdateSchema,
} from '~/lib/schemas/propAccounts';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

enum LedgerColumn {
    Account = 'account',
    Amount = 'amount',
    ApprovedOn = 'approved-on',
    CashFlow = 'cash-flow',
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

const NEWEST_TRANSFER_FIRST = [{ desc: true, id: TransferColumn.Date }];

const PENDING_ENTRIES = 10;
const PENDING_FIGURE = '…';
const PENDING_FIRMS = 3;

const CSV_MIME_TYPE = 'text/csv;charset=utf-8';

const ENTRY_FILTERS: ReadonlyMap<string, LedgerEntryFilter> = new Map(
    Object.values(LedgerEntryFilter).map((member) => [member, member]),
);

interface AccountFilterOption {
    readonly label: string;
    readonly value: string;
}

type LedgerPayout = Extract<
    LedgerEntry,
    { kind: LedgerEntryKind.Payout }
>['payout'];

type LedgerText = TextContext<'propAccountPages.ledger'>;

interface PayoutLagRow {
    readonly firm: string;
    readonly hasEstimate: boolean;
    readonly key: string;
    readonly requestToApproval: string;
    readonly requestToApprovalDays: null | number;
    readonly requestToPaid: string;
    readonly requestToPaidDays: null | number;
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
                      text,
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
        [accountsText, accounts, externalFirms, payouts, text, userId],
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
                    description={t('emptyDescription')}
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
                    toolbarEnd={
                        <>
                            <Button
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
                    }
                />
                {payoutLagSection()}
            </>
        );
    }

    return (
        <div className="flex flex-col gap-10">
            <section
                aria-labelledby="prop-ledger-heading"
                className="app-prop-accounts__ledger-list"
            >
                <ToolPanel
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

function approvedOnOf(entry: LedgerEntry): null | string {
    return entry.kind === LedgerEntryKind.Payout
        ? entry.payout.approvedOn
        : null;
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
    const addButton = (
        <AddRecordButton
            isDisabled={transfersQuery.isError}
            label={t('transfer.add')}
            onAdd={dialog.startAdding}
        />
    );
    return (
        <section aria-labelledby="prop-bankroll-heading">
            <ToolPanel
                contentClassName="gap-4"
                title={t('transfer.title')}
                titleId="prop-bankroll-heading"
            >
                <ListQueryStatus
                    query={transfersQuery}
                    subject="deposits and withdrawals"
                />
                {rows?.length === 0 && (
                    <EmptyState
                        action={addButton}
                        icon={Wallet}
                        size={EmptyStateSize.Compact}
                        title={t('transfer.emptyTitle')}
                    />
                )}
                {hasListRows(transfersQuery) && (
                    <DataTable
                        columns={[
                            {
                                accessorFn: (row) => row.occurredOn,
                                cell: ({ row: { original: row } }) => (
                                    <div className="tabular-nums">
                                        {format.date(row.occurredOn)}
                                    </div>
                                ),
                                header: t('transfer.date'),
                                id: TransferColumn.Date,
                                meta: { isRowHeader: true },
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
                                accessorFn: (row) => row.amountCents,
                                cell: ({ row: { original: row } }) => (
                                    <>{transferAmountText(format, row)}</>
                                ),
                                header: t('transfer.amount'),
                                id: TransferColumn.Amount,
                                meta: { align: DataTableAlign.End },
                            },
                            {
                                accessorFn: (row) => row.note,
                                cell: ({ row: { original: row } }) => (
                                    <div className="max-w-xs whitespace-pre-line text-muted-foreground">
                                        {row.note ?? ''}
                                    </div>
                                ),
                                header: t('transfer.note'),
                                id: TransferColumn.Note,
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
                                        title: t('transfer.deleteTitle'),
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
                    />
                )}
                {rows?.length !== 0 && addButton}
                <Dialog onOpenChange={dialog.onOpenChange} open={dialog.isOpen}>
                    {dialog.isOpen && (
                        <TransferForm
                            editing={dialog.editing}
                            onDone={dialog.close}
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

function editingStatementValues(row: StatementRow): StatementFormValues {
    return {
        asOf: row.asOf,
        basis: row.basis,
        firmValue: '',
        note: row.note ?? '',
        reportedPayoutCents: usdCentsToText(row.reportedPayoutCents),
    };
}

function emptyStatementValues(): StatementFormValues {
    return {
        asOf: localIsoDate(new Date()),
        basis: UNSET_SELECT_VALUE,
        firmValue: '',
        note: '',
        reportedPayoutCents: '',
    };
}

function emptyTransferValues(): TransferFormValues {
    return {
        amountCents: '',
        kind: BankrollTransferKind.Deposit,
        note: '',
        occurredOn: localIsoDate(new Date()),
    };
}

function EntryAmount({ entry }: { entry: LedgerEntry }) {
    const text = useText('propAccountPages.ledger');
    const { format, t } = text;
    switch (entry.kind) {
        case LedgerEntryKind.Fee: {
            return (
                <>{signedUsdCentsText(format, ledgerFeeCashCents(entry.fee))}</>
            );
        }
        case LedgerEntryKind.Payout: {
            const { grossCents } = entry.payout;
            const netText = payoutNetText(text, entry.payout);
            return (
                <>
                    <div>
                        {t('grossAmount', {
                            amount: usdCentsText(format, grossCents),
                        })}
                    </div>
                    {netText !== null && (
                        <div className="text-xs text-muted-foreground">
                            {netText}
                        </div>
                    )}
                </>
            );
        }
    }
}

function entryAmountCents(entry: LedgerEntry): number {
    return entry.kind === LedgerEntryKind.Fee
        ? ledgerFeeCashCents(entry.fee)
        : entry.payout.grossCents;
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

    return (
        <section aria-labelledby="prop-reconciliation-heading">
            <ToolPanel
                contentClassName="gap-4"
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
                                cell: ({ row: { original: entry } }) => (
                                    <span className="tabular-nums">
                                        {format.date(entry.asOf)}
                                    </span>
                                ),
                                header: t('statement.asOf'),
                                id: ReconciliationColumn.AsOf,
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
                                meta: { align: DataTableAlign.End },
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
                                meta: { align: DataTableAlign.End },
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
                                meta: { align: DataTableAlign.End },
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
                                            title: t('statement.deleteTitle'),
                                        }),
                                    ];
                                },
                                isPendingOf: (entry) =>
                                    remove.isPending &&
                                    remove.variables.id === entry.id,
                                labelOf: (entry) =>
                                    t('statement.row', {
                                        date: format.date(entry.asOf),
                                    }),
                            }),
                        ]}
                        data={[...(entries ?? [])]}
                        isLoading={isPending}
                        rowId={(entry) => entry.id}
                    />
                )}
                <AddRecordButton
                    isDisabled={statementsQuery.isError}
                    label={t('statement.add')}
                    onAdd={dialog.startAdding}
                />
                <Dialog onOpenChange={dialog.onOpenChange} open={dialog.isOpen}>
                    {dialog.isOpen && (
                        <StatementForm
                            editing={dialog.editing}
                            externalFirms={externalFirms}
                            onDone={dialog.close}
                        />
                    )}
                </Dialog>
            </ToolPanel>
        </section>
    );
}

function formatLagDays(
    { format, t }: LedgerText,
    estimate: null | SampledEstimate,
): string {
    if (estimate === null) return format.notApplicable;
    const days = format.number(estimate.value, 1);
    const sampleSize = String(estimate.n);
    return estimate.standardError === null
        ? t('payoutLag.days', { days, sampleSize })
        : t('payoutLag.daysWithError', {
              days,
              error: format.number(estimate.standardError, 1),
              sampleSize,
          });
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

function ledgerColumns(
    text: LedgerText,
    accountsText: AccountsText,
): DataTableColumn<LedgerEntry>[] {
    const { format, t } = text;
    return [
        {
            accessorFn: (entry) => entry.on,
            cell: ({ row: { original: entry } }) => (
                <span className="tabular-nums">{format.date(entry.on)}</span>
            ),
            header: t('columns.date'),
            id: LedgerColumn.Date,
            meta: { isRowHeader: true },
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
        },
        {
            accessorFn: (entry) => describeEntry(accountsText, entry),
            cell: ({ row: { original: entry } }) =>
                describeEntry(accountsText, entry),
            header: t('columns.entry'),
            id: LedgerColumn.Entry,
        },
        {
            accessorFn: entryAmountCents,
            cell: ({ row: { original: entry } }) => (
                <EntryAmount entry={entry} />
            ),
            header: t('columns.amount'),
            id: LedgerColumn.Amount,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: approvedOnOf,
            cell: ({ row: { original: entry } }) => (
                <span className="tabular-nums">
                    {entry.kind === LedgerEntryKind.Payout &&
                    entry.payout.approvedOn !== null
                        ? format.date(entry.payout.approvedOn)
                        : ''}
                </span>
            ),
            header: t('columns.approvedOn'),
            id: LedgerColumn.ApprovedOn,
        },
        {
            accessorFn: (entry) => cashFlowText(text, entry),
            cell: ({ row: { original: entry } }) => cashFlowText(text, entry),
            header: t('columns.cashFlow'),
            id: LedgerColumn.CashFlow,
        },
        {
            accessorFn: entryNote,
            cell: ({ row: { original: entry } }) => (
                <div className="max-w-xs whitespace-pre-line text-muted-foreground">
                    {entryNote(entry) ?? ''}
                </div>
            ),
            header: t('columns.note'),
            id: LedgerColumn.Note,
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
    toolbarEnd,
}: {
    readonly accountOptions: readonly AccountFilterOption[];
    readonly entries: readonly LedgerEntry[];
    readonly filters: LedgerFilters;
    readonly isLoading: boolean;
    readonly onFiltersChange: (next: LedgerFilters) => void;
    readonly onSearchChange: (next: string) => void;
    readonly search: string;
    readonly toolbarEnd: ReactNode;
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
            emptyState={
                <EmptyState
                    description={t('noMatchDescription')}
                    title={t('noMatchTitle')}
                />
            }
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
            skeletonRows={PENDING_ENTRIES}
            toolbarEnd={toolbarEnd}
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
                        id: 'payouts',
                        label: t('totals.payouts', {
                            paid: isLoading
                                ? PENDING_FIGURE
                                : String(cash.paidPayouts),
                        }),
                        value: usdCentsText(format, cash.payouts),
                    },
                    {
                        id: 'spend',
                        label: t('totals.spend', {
                            refunds: isLoading
                                ? PENDING_FIGURE
                                : usdCentsText(format, cash.refunds),
                        }),
                        value: usdCentsText(format, cash.spend),
                    },
                    {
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

function parsedReportedPayoutCents(
    text: string,
    context: z.RefinementCtx,
): null | number {
    const reported = parseMoneyText(text);
    if (reported.kind === EntryTextKind.Valid) return reported.cents;
    context.addIssue({
        code: 'custom',
        message:
            reported.kind === EntryTextKind.Invalid
                ? reported.message
                : errorText('propAccounts.accountPages.reportedTotalRequired'),
        path: ['reportedPayoutCents'],
    });
    return null;
}

function PayoutLagCard({
    isLoading,
    rows,
}: {
    readonly isLoading: boolean;
    readonly rows: readonly PayoutLagRow[];
}) {
    const { t } = useText('propAccountPages.ledger');
    if (!isLoading && rows.every((row) => !row.hasEstimate)) return null;
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>{t('payoutLag.title')}</PanelSubheading>
            <DataTable
                columns={[
                    {
                        accessorFn: (row) => row.firm,
                        cell: ({ row }) => <>{row.original.firm}</>,
                        header: t('payoutLag.firm'),
                        id: PayoutLagColumn.Firm,
                        meta: { isRowHeader: true },
                    },
                    {
                        accessorFn: (row) => row.requestToApprovalDays,
                        cell: ({ row }) => (
                            <FigureText
                                className="tabular-nums"
                                reason={t('payoutLag.noDates')}
                                text={row.original.requestToApproval}
                            />
                        ),
                        header: t('payoutLag.requestToApproval'),
                        id: PayoutLagColumn.RequestToApproval,
                    },
                    {
                        accessorFn: (row) => row.requestToPaidDays,
                        cell: ({ row }) => (
                            <FigureText
                                className="tabular-nums"
                                reason={t('payoutLag.noDates')}
                                text={row.original.requestToPaid}
                            />
                        ),
                        header: t('payoutLag.requestToPaid'),
                        id: PayoutLagColumn.RequestToPaid,
                    },
                ]}
                data={[...rows]}
                isLoading={isLoading}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
                skeletonRows={PENDING_FIRMS}
            />
        </div>
    );
}

function payoutLagRowsOf(
    text: LedgerText,
    accountsText: AccountsText,
    lag: PayoutLag,
    externalFirms: readonly ExternalFirmName[],
): readonly PayoutLagRow[] {
    return lag.perFirm.map((entry) => ({
        firm: firmKeyLabel(accountsText, entry.firmKey, externalFirms),
        hasEstimate:
            entry.requestToApproval !== null || entry.requestToPaid !== null,
        key: firmKeyId(entry.firmKey),
        requestToApproval: formatLagDays(text, entry.requestToApproval),
        requestToApprovalDays: entry.requestToApproval?.value ?? null,
        requestToPaid: formatLagDays(text, entry.requestToPaid),
        requestToPaidDays: entry.requestToPaid?.value ?? null,
    }));
}

function payoutNetText(
    { format, t }: LedgerText,
    { netCents, status }: Pick<LedgerPayout, 'netCents' | 'status'>,
): null | string {
    switch (status) {
        case PayoutStatus.Cancelled:
        case PayoutStatus.Denied: {
            return null;
        }
        case PayoutStatus.Paid: {
            return netCents === null
                ? t('netNotEntered')
                : t('receivedAmount', {
                      amount: usdCentsText(format, netCents),
                  });
        }
        case PayoutStatus.Requested: {
            return netCents === null
                ? t('netNotEntered')
                : t('expectedAmount', {
                      amount: usdCentsText(format, netCents),
                  });
        }
    }
}
function StatementForm({
    editing,
    externalFirms,
    onDone,
}: {
    readonly editing: null | StatementRow;
    readonly externalFirms: readonly ExternalFirmName[];
    readonly onDone: () => void;
}) {
    const { t } = useText('propAccountPages.ledger');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.firmStatement.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.firmStatement.update.mutationOptions(),
    );
    const schema = statementFormSchema(editing?.id ?? null);
    const form = useForm<StatementFormValues>({
        defaultValues:
            editing === null
                ? emptyStatementValues()
                : editingStatementValues(editing),
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();

    const save = async (values: StatementFormValues) => {
        const parsed = schema.safeParse(values);
        if (!parsed.success) return;
        try {
            if ('id' in parsed.data) {
                await update.mutateAsync(parsed.data);
                toast.success(t('statement.saved'));
            } else {
                await create.mutateAsync(parsed.data);
                toast.success(t('statement.recorded'));
            }
            onDone();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : t('couldNotSave'),
            );
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <FormDialog
            form={form}
            onCancel={onDone}
            onSubmit={save}
            pending={create.isPending || update.isPending}
            submitLabel={t(
                editing === null ? 'statement.add' : 'statement.save',
            )}
            title={t(
                editing === null ? 'statement.addTitle' : 'statement.editTitle',
            )}
        >
            {editing === null ? (
                <Controller
                    control={form.control}
                    name="firmValue"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-firmValue`}>
                                {t('statement.firm')}
                            </FieldLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-firmValue`}
                                    ref={field.ref}
                                >
                                    <SelectValue
                                        placeholder={t('statement.chooseFirm')}
                                    >
                                        {
                                            firmSelectOptions(
                                                externalFirms,
                                            ).find(
                                                (option) =>
                                                    option.value ===
                                                    field.value,
                                            )?.label
                                        }
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {firmSelectOptions(externalFirms).map(
                                        (option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
            ) : (
                <DetailList
                    items={[
                        {
                            id: 'firm',
                            label: t('statement.firm'),
                            value: firmKeyLabel(
                                accountsText,
                                firmKeyOf(firmColumnsOf(editing)),
                                externalFirms,
                            ),
                        },
                    ]}
                />
            )}
            <Controller
                control={form.control}
                name="asOf"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-asOf`}>
                            {t('statement.asOf')}
                        </FieldLabel>
                        <IsoDatePicker
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-asOf`}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="basis"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-basis`}>
                            {t('statement.basis')}
                        </FieldLabel>
                        <Select
                            onValueChange={(next) => {
                                const parsedBasis = z
                                    .enum(ReportedPayoutBasis)
                                    .safeParse(next).data;
                                if (parsedBasis !== undefined) {
                                    field.onChange(parsedBasis);
                                }
                            }}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-basis`}
                                ref={field.ref}
                            >
                                <SelectValue
                                    placeholder={t('statement.chooseBasis')}
                                >
                                    {field.value === UNSET_SELECT_VALUE
                                        ? undefined
                                        : reportedPayoutBasisLabel(
                                              accountsText,
                                              field.value,
                                          )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(ReportedPayoutBasis).map(
                                    (basis) => (
                                        <SelectItem key={basis} value={basis}>
                                            {reportedPayoutBasisLabel(
                                                accountsText,
                                                basis,
                                            )}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="reportedPayoutCents"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-reportedPayoutCents`}>
                            {t('statement.reportedTotal')}
                        </FieldLabel>
                        <MoneyInput
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-reportedPayoutCents`}
                            {...field}
                        />
                        <FieldDescription>
                            {t('statement.reportedTotalHint')}
                        </FieldDescription>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
        </FormDialog>
    );
}

function statementFormSchema(editingId: null | string) {
    return statementFormShape.transform((values, context) => {
        if (values.basis === UNSET_SELECT_VALUE) {
            context.addIssue({
                code: 'custom',
                message: errorText('propAccounts.accountPages.basisRequired'),
                path: ['basis'],
            });
            return z.NEVER;
        }
        const reportedPayoutCents = parsedReportedPayoutCents(
            values.reportedPayoutCents,
            context,
        );
        if (reportedPayoutCents === null) return z.NEVER;
        if (editingId === null) {
            const firmColumns = firmColumnsFromSelectValue(values.firmValue);
            if (firmColumns === null) {
                context.addIssue({
                    code: 'custom',
                    message: errorText('propAccounts.accountPages.pickFirm'),
                    path: ['firmValue'],
                });
                return z.NEVER;
            }
            const parsed = firmStatementCreateSchema.safeParse({
                ...firmColumns,
                asOf: values.asOf,
                basis: values.basis,
                note: nullIfBlank(values.note),
                reportedPayoutCents,
            });
            return parsedOrIssues(parsed, context);
        }
        const parsed = firmStatementUpdateSchema.safeParse({
            asOf: values.asOf,
            basis: values.basis,
            id: editingId,
            note: nullIfBlank(values.note),
            reportedPayoutCents,
        });
        return parsedOrIssues(parsed, context);
    });
}

function transferAmountText(
    format: LocaleFormat,
    { amountCents, kind }: Pick<TransferRow, 'amountCents' | 'kind'>,
): string {
    const sign = kind === BankrollTransferKind.Withdrawal ? '-' : '+';
    return `${sign}${usdCentsText(format, amountCents)}`;
}

const statementFormShape = z.object({
    asOf: z.string(),
    basis: z.union([
        z.enum(ReportedPayoutBasis),
        z.literal(UNSET_SELECT_VALUE),
    ]),
    firmValue: z.string(),
    note: z.string(),
    reportedPayoutCents: z.string(),
});

type StatementFormValues = z.input<typeof statementFormShape>;

type StatementRow =
    RouterOutputs['propAccounts']['firmStatement']['list'][number];

function TransferForm({
    editing,
    onDone,
}: {
    readonly editing: null | TransferRow;
    readonly onDone: () => void;
}) {
    const { t } = useText('propAccountPages.ledger');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.bankroll.create.mutationOptions(),
    );
    const update = useMutation(
        api.propAccounts.bankroll.update.mutationOptions(),
    );
    const schema = transferFormSchema();
    const form = useForm<TransferFormValues>({
        defaultValues:
            editing === null
                ? emptyTransferValues()
                : {
                      amountCents: usdCentsToText(editing.amountCents),
                      kind: editing.kind,
                      note: editing.note ?? '',
                      occurredOn: editing.occurredOn,
                  },
        resolver: zodResolver(schema, undefined, { raw: true }),
    });
    const formId = useId();

    const save = async (values: TransferFormValues) => {
        const parsed = schema.safeParse(values);
        if (!parsed.success) return;
        const draft = parsed.data;
        try {
            if (editing === null) {
                await create.mutateAsync(draft);
                toast.success(t('transfer.recorded'));
            } else {
                await update.mutateAsync({ ...draft, id: editing.id });
                toast.success(t('transfer.saved'));
            }
            onDone();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : t('couldNotSave'),
            );
        } finally {
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        }
    };

    return (
        <FormDialog
            form={form}
            onCancel={onDone}
            onSubmit={save}
            pending={create.isPending || update.isPending}
            submitLabel={t(editing === null ? 'transfer.add' : 'transfer.save')}
            title={t(
                editing === null ? 'transfer.addTitle' : 'transfer.editTitle',
            )}
        >
            <Controller
                control={form.control}
                name="kind"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-kind`}>
                            {t('transfer.kind')}
                        </FieldLabel>
                        <Select
                            onValueChange={(next) => {
                                const parsedKind = z
                                    .enum(BankrollTransferKind)
                                    .safeParse(next).data;
                                if (parsedKind !== undefined) {
                                    field.onChange(parsedKind);
                                }
                            }}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-kind`}
                                ref={field.ref}
                            >
                                <SelectValue>
                                    {bankrollTransferKindLabel(
                                        accountsText,
                                        field.value,
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {Object.values(BankrollTransferKind).map(
                                    (kind) => (
                                        <SelectItem key={kind} value={kind}>
                                            {bankrollTransferKindLabel(
                                                accountsText,
                                                kind,
                                            )}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="amountCents"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-amountCents`}>
                            {t('transfer.amount')}
                        </FieldLabel>
                        <MoneyInput
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-amountCents`}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="occurredOn"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-occurredOn`}>
                            {t('transfer.date')}
                        </FieldLabel>
                        <IsoDatePicker
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-occurredOn`}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name="note"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-note`}>
                            {t('transfer.noteOptional')}
                        </FieldLabel>
                        <Input
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-note`}
                            {...field}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
        </FormDialog>
    );
}

function transferFormSchema() {
    return transferFormShape.transform((values, context) => {
        const amount = parseMoneyText(values.amountCents);
        if (amount.kind !== EntryTextKind.Valid) {
            context.addIssue({
                code: 'custom',
                message:
                    amount.kind === EntryTextKind.Invalid
                        ? amount.message
                        : errorText('propAccounts.accountPages.amountRequired'),
                path: ['amountCents'],
            });
            return z.NEVER;
        }
        const parsed = bankrollTransferCreateSchema.safeParse({
            amountCents: amount.cents,
            kind: values.kind,
            note: nullIfBlank(values.note),
            occurredOn: values.occurredOn,
        });
        return parsedOrIssues(parsed, context);
    });
}

const transferFormShape = z.object({
    amountCents: z.string(),
    kind: z.enum(BankrollTransferKind),
    note: z.string(),
    occurredOn: z.string(),
});

type TransferFormValues = z.input<typeof transferFormShape>;

type TransferRow = RouterOutputs['propAccounts']['bankroll']['list'][number];
