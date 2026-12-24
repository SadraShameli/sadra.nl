'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheck, FileUp } from 'lucide-react';
import {
    type ReactNode,
    useDeferredValue,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';
import { toast } from 'sonner';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/AccountDetailText';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountListFilters';
import {
    accountOptInOptions,
    accountPlanOptions,
    planTagLabel,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountPlanOptions';
import {
    ErrorNoticeTitle,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/QueryErrorNotice';
import { messageWithConsequence } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/sentenceText';
import { DetailList, DetailListLayout } from '~/components/DetailList';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '~/components/ui/field';
import { FilePicker } from '~/components/ui/file-picker';
import InfoPopover from '~/components/ui/info-popover';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Skeleton } from '~/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { Textarea } from '~/components/ui/textarea';
import { type FullTextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    AccountStage,
    AccountTracking,
    DashboardBalanceConvention,
    type ExternalFirmName,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    ACCOUNT_CSV_COLUMNS,
    AccountCsvColumn,
    csvCommitPayload,
    CsvFailureKind,
    type CsvIssue,
    csvIssues,
    type CsvPreview,
    CsvTableKind,
    describeCsvFailure,
    type ExistingAccountLabel,
    MAX_CSV_BYTES,
    previewAccountCsv,
    previewSnapshotCsv,
    REQUIRED_ACCOUNT_CSV_COLUMNS,
    REQUIRED_SNAPSHOT_CSV_COLUMNS,
    SNAPSHOT_CSV_COLUMNS,
    type SnapshotCsvAccount,
    SnapshotCsvColumn,
    snapshotCsvWarnings,
} from '~/lib/prop-accounts/csv';
import { ALL_FIRMS, type FirmId, LISTED_FIRM_IDS } from '~/lib/prop-calculator';
import { MAX_IMPORT_ROWS } from '~/lib/schemas/propAccounts';
import { useTRPC } from '~/trpc/react';

enum ImportKind {
    Accounts = 'accounts',
    Snapshots = 'snapshots',
}

enum ImportViewColumn {
    AccountSize = 'accountsize',
    Firm = 'firm',
    OfferedOptIns = 'offered-opt-ins',
    Plan = 'plan',
    PlanSerial = 'plan-serial',
}

enum PreviewColumn {
    Check = 'check',
    Row = 'row',
}

type ImportPageText = FullTextContext<'propAccountPages.import'>;

interface ImportPanelProperties<Column extends string, Value> {
    readonly columns: readonly Column[];
    readonly commitError: null | string;
    readonly describeColumn: (column: Column) => string;
    readonly isCommitting: boolean;
    readonly isOutdated: boolean;
    readonly kind: ImportKind;
    readonly onCommit: (values: readonly Value[]) => void;
    readonly onTextChange: (text: string) => void;
    readonly preview: CsvPreview<Column, Value> | null;
    readonly previewIsCurrent: boolean;
    readonly reference?: ReactNode;
    readonly required: readonly Column[];
    readonly shownColumns: readonly Column[];
    readonly text: string;
    readonly warnings: readonly CsvIssue[];
}

interface ImportText {
    readonly clearCommitted: () => void;
    readonly markCommitted: () => void;
    readonly setText: (text: string) => void;
    readonly text: string;
}

interface PlanReferenceRow {
    readonly firmId: FirmId;
    readonly label: string;
    readonly optIns: string;
    readonly planSerial: string;
    readonly size: number;
    readonly tags: string;
}

const NO_CSV_WARNINGS: readonly CsvIssue[] = [];

const ACCOUNT_SHOWN_COLUMNS: readonly AccountCsvColumn[] = [
    AccountCsvColumn.Label,
    AccountCsvColumn.Firm,
    AccountCsvColumn.Plan,
    AccountCsvColumn.Stage,
];

const SNAPSHOT_SHOWN_COLUMNS: readonly SnapshotCsvColumn[] = [
    SnapshotCsvColumn.Account,
    SnapshotCsvColumn.AsOf,
    SnapshotCsvColumn.Balance,
];

export function ImportView() {
    const { t } = useText('propAccountPages.import');
    const api = useTRPC();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );

    if (accountsQuery.data === undefined) {
        return accountsQuery.isError ? (
            <QueryErrorNotice
                consequence={t('consequence.accounts')}
                query={accountsQuery}
                title={ErrorNoticeTitle.Accounts}
            />
        ) : (
            <Skeleton
                aria-label={t('loadingAccounts')}
                className="h-64 w-full"
                role="status"
            />
        );
    }

    return (
        <Tabs
            className="flex flex-col gap-6"
            defaultValue={ImportKind.Accounts}
        >
            {accountsQuery.isError && (
                <StatusRow
                    actions={<RetryFailedLoads />}
                    detail={messageWithConsequence(
                        accountsQuery.error.message,
                        t('accountsRefreshConsequence'),
                    )}
                    title={t('accountsRefreshFailed')}
                    tone={StatusTone.Warn}
                />
            )}
            <TabsList className="self-start">
                <TabsTrigger value={ImportKind.Accounts}>
                    {t('tab.accounts')}
                </TabsTrigger>
                <TabsTrigger value={ImportKind.Snapshots}>
                    {t('tab.snapshots')}
                </TabsTrigger>
            </TabsList>
            <TabsContent value={ImportKind.Accounts}>
                <AccountImportTab
                    accounts={accountsQuery.data}
                    isOutdated={accountsQuery.isError}
                />
            </TabsContent>
            <TabsContent value={ImportKind.Snapshots}>
                <SnapshotImport
                    accounts={accountsQuery.data}
                    isOutdated={accountsQuery.isError}
                />
            </TabsContent>
        </Tabs>
    );
}

function accountColumnHints({
    format,
    t,
}: ImportPageText): Readonly<Record<AccountCsvColumn, string>> {
    const date = t('hint.date');
    const personalCap = t('hint.personalCap');
    return {
        [AccountCsvColumn.AccountSize]: t('hint.accountSize'),
        [AccountCsvColumn.DailyLossLimit]: personalCap,
        [AccountCsvColumn.DailyProfitCap]: personalCap,
        [AccountCsvColumn.DashboardConvention]: t('hint.dashboardConvention', {
            default: DashboardBalanceConvention.Nominal,
            values: format.disjunctionList(
                Object.values(DashboardBalanceConvention),
            ),
        }),
        [AccountCsvColumn.ExternalAlias]: t('hint.externalAlias'),
        [AccountCsvColumn.Firm]: t('hint.firm', {
            firms: LISTED_FIRM_IDS.join(', '),
            ledgerOnly: AccountTracking.LedgerOnly,
        }),
        [AccountCsvColumn.FirstFundedTradeOn]: date,
        [AccountCsvColumn.FundedOn]: date,
        [AccountCsvColumn.FundedReset]: t('hint.fundedReset'),
        [AccountCsvColumn.Label]: t('hint.label'),
        [AccountCsvColumn.LiveStartBalance]: t('hint.liveStartBalance', {
            money: t('hint.money'),
        }),
        [AccountCsvColumn.MaxRiskPerTrade]: personalCap,
        [AccountCsvColumn.MaxTradesPerDay]: t('hint.maxTradesPerDay'),
        [AccountCsvColumn.Notes]: t('hint.freeText'),
        [AccountCsvColumn.OneTimeEarlyWithdrawal]: t('hint.offeredFlag'),
        [AccountCsvColumn.PayoutRequestOverride]: t(
            'hint.payoutRequestOverride',
        ),
        [AccountCsvColumn.Plan]: t('hint.plan', {
            ledgerOnly: AccountTracking.LedgerOnly,
        }),
        [AccountCsvColumn.PurchasedOn]: date,
        [AccountCsvColumn.RetainedCushion]: t('hint.retainedCushion'),
        [AccountCsvColumn.Round]: t('hint.round'),
        [AccountCsvColumn.Stage]: t('hint.stage', {
            stages: Object.values(AccountStage).join(', '),
        }),
        [AccountCsvColumn.Tags]: t('hint.tags'),
        [AccountCsvColumn.Tracking]: t('hint.tracking', {
            ledgerOnly: AccountTracking.LedgerOnly,
            modeled: AccountTracking.Modeled,
            values: format.disjunctionList(Object.values(AccountTracking)),
        }),
    };
}

function AccountImport({
    accounts,
    externalFirms,
    isOutdated,
}: {
    accounts: readonly ExistingAccountLabel[];
    externalFirms: readonly ExternalFirmName[];
    isOutdated: boolean;
}) {
    const pageText = useText('propAccountPages.import');
    const { t } = pageText;
    const api = useTRPC();
    const { clearCommitted, markCommitted, setText, text } = useImportText();
    const deferredText = useDeferredValue(text);
    const queryClient = useQueryClient();
    const importMany = useMutation(
        api.propAccounts.account.importMany.mutationOptions({
            onSuccess: (created) => {
                toast.success(
                    t('imported.accounts', {
                        count: created.length,
                        rows: String(created.length),
                    }),
                );
                clearCommitted();
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const preview = useMemo(
        () =>
            deferredText.trim() === ''
                ? null
                : previewAccountCsv(deferredText, accounts, externalFirms),
        [deferredText, accounts, externalFirms],
    );
    const columnHints = accountColumnHints(pageText);

    return (
        <div className="flex flex-col gap-6">
            <CsvImportPanel
                columns={ACCOUNT_CSV_COLUMNS}
                commitError={importMany.error?.message ?? null}
                describeColumn={(column) => columnHints[column]}
                isCommitting={importMany.isPending}
                isOutdated={isOutdated}
                kind={ImportKind.Accounts}
                onCommit={(values) => {
                    markCommitted();
                    importMany.mutate([...values]);
                }}
                onTextChange={(next) => {
                    setText(next);
                    if (!importMany.isPending) importMany.reset();
                }}
                preview={preview}
                previewIsCurrent={deferredText === text}
                reference={<PlanReference />}
                required={REQUIRED_ACCOUNT_CSV_COLUMNS}
                shownColumns={ACCOUNT_SHOWN_COLUMNS}
                text={text}
                warnings={NO_CSV_WARNINGS}
            />
        </div>
    );
}

function AccountImportTab({
    accounts,
    isOutdated,
}: {
    accounts: readonly ExistingAccountLabel[];
    isOutdated: boolean;
}) {
    const { t } = useText('propAccountPages.import');
    const api = useTRPC();
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    if (externalFirmsQuery.data !== undefined) {
        return (
            <>
                <StaleDataNotice
                    className="mb-4"
                    queries={[externalFirmsQuery]}
                    subject="firm list"
                />
                <AccountImport
                    accounts={accounts}
                    externalFirms={externalFirmsQuery.data}
                    isOutdated={isOutdated || externalFirmsQuery.isError}
                />
            </>
        );
    }
    return externalFirmsQuery.isError ? (
        <QueryErrorNotice
            consequence={t('consequence.firms')}
            query={externalFirmsQuery}
            title={ErrorNoticeTitle.Firms}
        />
    ) : (
        <Skeleton
            aria-label={t('loadingFirms')}
            className="h-64 w-full"
            role="status"
        />
    );
}

function ColumnReference<Column extends string>({
    columns,
    describeColumn,
    required,
}: {
    columns: readonly Column[];
    describeColumn: (column: Column) => string;
    required: readonly Column[];
}) {
    const { t } = useText('propAccountPages.import');
    return (
        <DetailList
            className="max-h-96 overflow-y-auto"
            items={columns.map((column) => ({
                id: column,
                label: column,
                value: (
                    <>
                        {required.includes(column) && (
                            <Badge className="mr-2">{t('required')}</Badge>
                        )}
                        {describeColumn(column)}
                    </>
                ),
            }))}
            label={t('columnsLabel')}
            layout={DetailListLayout.Stacked}
        />
    );
}

function CsvImportPanel<Column extends string, Value>({
    columns,
    commitError,
    describeColumn,
    isCommitting,
    isOutdated,
    kind,
    onCommit,
    onTextChange,
    preview,
    previewIsCurrent,
    reference,
    required,
    shownColumns,
    text,
    warnings,
}: ImportPanelProperties<Column, Value>) {
    const { t } = useText('propAccountPages.import');
    const accountsText = useText('propAccounts');
    const baseId = useId();
    const textId = `${baseId}-text`;
    const fileId = `${baseId}-file`;
    const [fileError, setFileError] = useState<null | string>(null);
    const payload = preview === null ? null : csvCommitPayload(preview);
    const issues = preview === null ? [] : csvIssues(preview);
    const canCommit =
        payload !== null && previewIsCurrent && !isCommitting && !isOutdated;

    const readFile = async (file: File) => {
        if (file.size > MAX_CSV_BYTES) {
            setFileError(
                describeCsvFailure(accountsText, {
                    actual: file.size,
                    kind: CsvFailureKind.TooLarge,
                    limit: MAX_CSV_BYTES,
                }),
            );
            return;
        }
        try {
            const content = await file.text();
            setFileError(null);
            onTextChange(content);
        } catch {
            setFileError(t('file.unreadable', { name: file.name }));
        }
    };

    return (
        <section
            aria-labelledby={`${baseId}-heading`}
            className={`app-prop-accounts__import-${kind}`}
        >
            <ToolPanel
                actions={reference}
                contentClassName="gap-4"
                info={
                    <ColumnReference
                        columns={columns}
                        describeColumn={describeColumn}
                        required={required}
                    />
                }
                title={t(`heading.${kind}`)}
                titleId={`${baseId}-heading`}
            >
                <Field>
                    <FieldLabel htmlFor={textId}>{t('csvText')}</FieldLabel>
                    <Textarea
                        aria-describedby={`${textId}-hint`}
                        className="min-h-48 font-mono text-xs"
                        disabled={isCommitting}
                        id={textId}
                        onChange={(event) => {
                            setFileError(null);
                            onTextChange(event.target.value);
                        }}
                        placeholder={t(`placeholder.${kind}`)}
                        spellCheck={false}
                        value={text}
                    />
                    <FieldDescription id={`${textId}-hint`}>
                        {t('textHint', { rows: String(MAX_IMPORT_ROWS) })}
                    </FieldDescription>
                </Field>
                <div className="flex flex-wrap items-center gap-3">
                    <FieldLabel className="sr-only" htmlFor={fileId}>
                        {t(`file.upload.${kind}`)}
                    </FieldLabel>
                    <FilePicker
                        accept=".csv,.tsv,.txt,text/csv,text/plain"
                        buttonLabel={t('file.choose')}
                        disabled={isCommitting}
                        fileName={text === '' ? null : t('file.loaded')}
                        id={fileId}
                        onFile={(file) => {
                            void readFile(file);
                        }}
                    />
                    {text !== '' && (
                        <Button
                            disabled={isCommitting}
                            onClick={() => {
                                setFileError(null);
                                onTextChange('');
                            }}
                            type="button"
                            variant="outline"
                        >
                            {t('file.clear')}
                        </Button>
                    )}
                </div>
                {fileError !== null && (
                    <QueryErrorNotice
                        message={fileError}
                        title={t('file.notLoaded')}
                    />
                )}
                {preview?.kind === CsvTableKind.Failed && (
                    <QueryErrorNotice
                        message={describeCsvFailure(
                            accountsText,
                            preview.failure,
                        )}
                        title={t('notImportable')}
                    />
                )}
                {preview?.kind === CsvTableKind.Parsed && (
                    <PreviewTable
                        issueCount={issues.length}
                        preview={preview}
                        shownColumns={shownColumns}
                        warnings={warnings}
                    />
                )}
                {commitError !== null && (
                    <QueryErrorNotice
                        message={commitError}
                        title={t('nothingImported')}
                    />
                )}
                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        disabled={!canCommit}
                        onClick={() => {
                            if (payload !== null) onCommit(payload);
                        }}
                        type="button"
                    >
                        <FileUp />
                        {payload === null
                            ? t(`heading.${kind}`)
                            : t(`button.${kind}`, {
                                  count: payload.length,
                                  rows: String(payload.length),
                              })}
                    </Button>
                    {preview !== null && payload === null && (
                        <p className="text-sm text-muted-foreground">
                            {t('fixIssues')}
                        </p>
                    )}
                </div>
            </ToolPanel>
        </section>
    );
}

function describeIssue(
    { t, writeError }: ImportPageText,
    issue: CsvIssue,
): string {
    const problem = writeError(issue.message);
    return issue.column === null
        ? t('preview.rowIssue', { problem })
        : t('preview.columnIssue', { column: issue.column, problem });
}

function PlanReference() {
    const { t } = useText('propAccountPages.import');
    const detailText = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const rows = useMemo(
        () => planReferenceRows(detailText, accountsText),
        [accountsText, detailText],
    );
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" type="button" variant="outline">
                    {t('plans.button')}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{t('plans.title')}</DialogTitle>
                </DialogHeader>
                <ScrollArea className="h-[60vh]">
                    <DataTable
                        columns={[
                            {
                                accessorFn: (row) => row.firmId,
                                cell: ({ row }) => (
                                    <span className="font-mono">
                                        {row.original.firmId}
                                    </span>
                                ),
                                header: 'firm',
                                id: ImportViewColumn.Firm,
                            },
                            {
                                accessorFn: (row) => row.planSerial,
                                cell: ({ row }) => (
                                    <span className="font-mono">
                                        {row.original.planSerial}
                                    </span>
                                ),
                                header: 'plan',
                                id: ImportViewColumn.PlanSerial,
                                meta: { isRowHeader: true },
                            },
                            {
                                accessorFn: (row) => row.size,
                                cell: ({ row }) => (
                                    <span className="tabular-nums">
                                        {row.original.size}
                                    </span>
                                ),
                                header: 'accountSize',
                                id: ImportViewColumn.AccountSize,
                            },
                            {
                                accessorFn: (row) => `${row.label} ${row.tags}`,
                                cell: ({ row }) => (
                                    <>
                                        {row.original.label}
                                        {row.original.tags !== '' && (
                                            <span className="ml-2 text-xs text-muted-foreground">
                                                ({row.original.tags})
                                            </span>
                                        )}
                                    </>
                                ),
                                header: t('plans.plan'),
                                id: ImportViewColumn.Plan,
                            },
                            {
                                accessorFn: (row) => row.optIns || undefined,
                                cell: ({ row }) => (
                                    <span className="text-muted-foreground">
                                        {row.original.optIns === ''
                                            ? t('plans.none')
                                            : row.original.optIns}
                                    </span>
                                ),
                                header: t('plans.optIns'),
                                id: ImportViewColumn.OfferedOptIns,
                            },
                        ]}
                        data={[...rows]}
                        kind={DataTableKind.Comparison}
                        rowId={(row) => row.planSerial}
                    />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}

function planReferenceRows(
    detailText: AccountDetailText,
    accountsText: AccountsText,
): readonly PlanReferenceRow[] {
    return ALL_FIRMS.flatMap((firm) =>
        accountPlanOptions(firm).map((option) => {
            const plan = firm.findPlanBySerial(option.planSerial);
            return {
                firmId: firm.id,
                label: option.label,
                optIns:
                    plan === null
                        ? ''
                        : accountOptInOptions(accountsText, plan)
                              .map((optIn) => optIn.label)
                              .join(', '),
                planSerial: option.planSerial,
                size: plan?.id.accountSize ?? 0,
                tags: option.tags
                    .map((tag) => planTagLabel(detailText, tag))
                    .join(', '),
            };
        }),
    );
}

function PreviewTable<Column extends string, Value>({
    issueCount,
    preview,
    shownColumns,
    warnings,
}: {
    issueCount: number;
    preview: Extract<CsvPreview<Column, Value>, { kind: CsvTableKind.Parsed }>;
    shownColumns: readonly Column[];
    warnings: readonly CsvIssue[];
}) {
    const text = useText('propAccountPages.import');
    const { t } = text;
    const rowsWithIssues = preview.rows.filter(
        (row) => row.issues.length > 0,
    ).length;
    const warningsByRow = Map.groupBy(warnings, (warning) => warning.rowNumber);
    const rowCount = String(preview.rows.length);
    const readText =
        rowsWithIssues === 0
            ? t('preview.readReady', { rows: rowCount })
            : t('preview.readWithIssues', {
                  affected: String(rowsWithIssues),
                  count: issueCount,
                  issues: String(issueCount),
                  rows: rowCount,
              });
    const warningText =
        warningsByRow.size === 0
            ? null
            : t('preview.warnings', {
                  count: warningsByRow.size,
                  rows: String(warningsByRow.size),
              });
    type PreviewRow = (typeof preview.rows)[number];
    return (
        <div className="flex flex-col gap-3">
            <StatusRow
                title={
                    warningText === null
                        ? readText
                        : `${readText} ${warningText}`
                }
                tone={issueCount === 0 ? StatusTone.Pass : StatusTone.Warn}
            />
            <DataTable
                columns={[
                    {
                        cell: ({ row: { original: row } }) => (
                            <span className="tabular-nums">
                                {row.rowNumber}
                            </span>
                        ),
                        header: t('preview.row'),
                        id: PreviewColumn.Row,
                        meta: { isRowHeader: true },
                    },
                    ...shownColumns.map(
                        (column): DataTableColumn<PreviewRow> => ({
                            cell: ({ row: { original: row } }) => (
                                <div className="max-w-48 truncate">
                                    {row.cells.get(column) ?? ''}
                                </div>
                            ),
                            header: column,
                            id: column,
                        }),
                    ),
                    {
                        cell: ({ row: { original: row } }) =>
                            row.issues.length === 0 ? (
                                <div className="flex flex-col gap-1">
                                    <span className="flex items-center gap-1">
                                        <CircleCheck
                                            aria-hidden
                                            className="size-4"
                                        />
                                        {t('preview.ready')}
                                    </span>
                                    <RowWarnings
                                        warnings={
                                            warningsByRow.get(row.rowNumber) ??
                                            NO_CSV_WARNINGS
                                        }
                                    />
                                </div>
                            ) : (
                                <ul className="flex flex-col gap-1">
                                    {row.issues.map((issue, index) => (
                                        <li key={index}>
                                            {describeIssue(text, issue)}
                                        </li>
                                    ))}
                                </ul>
                            ),
                        header: t('preview.check'),
                        id: PreviewColumn.Check,
                    },
                ]}
                data={[...preview.rows]}
                kind={DataTableKind.Sequence}
                rowId={(row) => String(row.rowNumber)}
            />
        </div>
    );
}

function RowWarnings({ warnings }: { warnings: readonly CsvIssue[] }) {
    const text = useText('propAccountPages.import');
    if (warnings.length === 0) return null;
    return (
        <ul className="flex flex-col gap-1">
            {warnings.map((warning, index) => (
                <li key={index}>
                    {text.t('preview.warning', {
                        issue: describeIssue(text, warning),
                    })}
                </li>
            ))}
        </ul>
    );
}

function snapshotColumnHints({
    t,
}: ImportPageText): Readonly<Record<SnapshotCsvColumn, string>> {
    const date = t('hint.date');
    const money = t('hint.money');
    const wholeNumber = t('hint.wholeNumber');
    return {
        [SnapshotCsvColumn.Account]: t('hint.accountLabel'),
        [SnapshotCsvColumn.AsOf]: date,
        [SnapshotCsvColumn.Balance]: t('hint.firmBalance', { money }),
        [SnapshotCsvColumn.BalanceAtLastPayout]: money,
        [SnapshotCsvColumn.CumulativePayout]: t('hint.cumulativePayout', {
            money,
        }),
        [SnapshotCsvColumn.CycleBestDayProfit]: money,
        [SnapshotCsvColumn.DashboardFloor]: t('hint.dashboardFloor', { money }),
        [SnapshotCsvColumn.EvalBestDayProfit]: money,
        [SnapshotCsvColumn.FloorAtLastPayout]: money,
        [SnapshotCsvColumn.HighestEodBalance]: t('hint.highestEodBalance', {
            money,
        }),
        [SnapshotCsvColumn.HighestIntradayBalance]: money,
        [SnapshotCsvColumn.LastPayoutOn]: date,
        [SnapshotCsvColumn.LastTradedOn]: date,
        [SnapshotCsvColumn.PayoutsTaken]: wholeNumber,
        [SnapshotCsvColumn.QualifyingDaysSinceLastPayout]: wholeNumber,
        [SnapshotCsvColumn.TradingDays]: wholeNumber,
    };
}

function SnapshotImport({
    accounts,
    isOutdated,
}: {
    accounts: readonly SnapshotCsvAccount[];
    isOutdated: boolean;
}) {
    const pageText = useText('propAccountPages.import');
    const { t } = pageText;
    const api = useTRPC();
    const { clearCommitted, markCommitted, setText, text } = useImportText();
    const deferredText = useDeferredValue(text);
    const queryClient = useQueryClient();
    const storedQuery = useQuery(
        api.propAccounts.snapshot.latestForAll.queryOptions(),
    );
    const stored = storedQuery.data;
    const bulkCreate = useMutation(
        api.propAccounts.snapshot.bulkCreate.mutationOptions({
            onSuccess: (created) => {
                toast.success(
                    t('imported.snapshots', {
                        count: created.length,
                        rows: String(created.length),
                    }),
                );
                clearCommitted();
                return queryClient.invalidateQueries(
                    api.propAccounts.pathFilter(),
                );
            },
        }),
    );
    const preview = useMemo(
        () =>
            stored === undefined || deferredText.trim() === ''
                ? null
                : previewSnapshotCsv(deferredText, accounts, stored),
        [deferredText, accounts, stored],
    );
    const warnings = useMemo(
        () =>
            preview === null
                ? NO_CSV_WARNINGS
                : snapshotCsvWarnings(preview, accounts),
        [preview, accounts],
    );

    if (stored === undefined) {
        return storedQuery.isError ? (
            <QueryErrorNotice
                consequence={t('consequence.snapshots')}
                query={storedQuery}
                title={t('snapshotsLoadFailed')}
            />
        ) : (
            <Skeleton
                aria-label={t('loadingSnapshots')}
                className="h-64 w-full"
                role="status"
            />
        );
    }

    const columnHints = snapshotColumnHints(pageText);
    return (
        <div className="flex flex-col gap-4">
            <StaleDataNotice
                queries={[storedQuery]}
                subject="stored snapshots"
            />
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                {t('snapshotCheck.summary')}
                <InfoPopover title={t('snapshotCheck.title')}>
                    <p>{t('snapshotCheck.rows')}</p>
                    <p>{t('snapshotCheck.stages')}</p>
                    <p>{t('snapshotCheck.olderSnapshots')}</p>
                </InfoPopover>
            </div>
            <CsvImportPanel
                columns={SNAPSHOT_CSV_COLUMNS}
                commitError={bulkCreate.error?.message ?? null}
                describeColumn={(column) => columnHints[column]}
                isCommitting={bulkCreate.isPending}
                isOutdated={isOutdated || storedQuery.isError}
                kind={ImportKind.Snapshots}
                onCommit={(values) => {
                    markCommitted();
                    bulkCreate.mutate([...values]);
                }}
                onTextChange={(next) => {
                    setText(next);
                    if (!bulkCreate.isPending) bulkCreate.reset();
                }}
                preview={preview}
                previewIsCurrent={deferredText === text}
                required={REQUIRED_SNAPSHOT_CSV_COLUMNS}
                shownColumns={SNAPSHOT_SHOWN_COLUMNS}
                text={text}
                warnings={warnings}
            />
        </div>
    );
}

function useImportText(): ImportText {
    const [text, setText] = useState('');
    const committedText = useRef<null | string>(null);
    return {
        clearCommitted: () => {
            const committed = committedText.current;
            committedText.current = null;
            setText((current) => (current === committed ? '' : current));
        },
        markCommitted: () => {
            committedText.current = text;
        },
        setText,
        text,
    };
}
