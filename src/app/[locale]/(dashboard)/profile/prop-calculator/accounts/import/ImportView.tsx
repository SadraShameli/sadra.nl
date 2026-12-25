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

import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { accountFirmOptions } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPlanOptions';
import {
    ErrorNoticeTitle,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import {
    messageWithConsequence,
    sentenceOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { Field, FieldLabel } from '~/components/ui/field';
import { FilePicker } from '~/components/ui/file-picker';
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
import { useTRPC } from '~/trpc/react';

import { ColumnsCard } from './ColumnsCard';
import { EXAMPLE_ACCOUNT_CSV, EXAMPLE_SNAPSHOT_CSV } from './exampleCsv';
import { ImportKind } from './importKind';
import { PlanCodesDialog } from './PlanCodesDialog';

enum PreviewColumn {
    Check = 'check',
    Line = 'line',
}

type ImportPageText = FullTextContext<'propAccountPages.import'>;

interface ImportPanelProperties<Column extends string, Value> {
    readonly columns: readonly Column[];
    readonly commitError: null | string;
    readonly describeColumn: (column: Column) => string;
    readonly example: string;
    readonly info?: ReactNode;
    readonly isCommitting: boolean;
    readonly isOutdated: boolean;
    readonly kind: ImportKind;
    readonly onCommit: (values: readonly Value[]) => void;
    readonly onTextChange: (text: string) => void;
    readonly preview: CsvPreview<Column, Value> | null;
    readonly previewIsCurrent: boolean;
    readonly reference?: ReactNode;
    readonly required: readonly Column[];
    readonly shownColumns: readonly (Column & ShownColumn)[];
    readonly text: string;
    readonly warnings: readonly CsvIssue[];
}

interface ImportText {
    readonly clearCommitted: () => void;
    readonly markCommitted: () => void;
    readonly setText: (text: string) => void;
    readonly text: string;
}

type ShownColumn =
    | (typeof ACCOUNT_SHOWN_COLUMNS)[number]
    | (typeof SNAPSHOT_SHOWN_COLUMNS)[number];

const NO_CSV_WARNINGS: readonly CsvIssue[] = [];

const ACCOUNT_SHOWN_COLUMNS = [
    AccountCsvColumn.Label,
    AccountCsvColumn.Firm,
    AccountCsvColumn.Plan,
    AccountCsvColumn.Stage,
] as const;

const SNAPSHOT_SHOWN_COLUMNS = [
    SnapshotCsvColumn.Account,
    SnapshotCsvColumn.AsOf,
    SnapshotCsvColumn.Balance,
] as const;

export function ImportView() {
    const { t } = useText('propAccountPages.import');
    const api = useTRPC();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );

    if (accountsQuery.isError && accountsQuery.data === undefined) {
        return (
            <QueryErrorNotice
                consequence={t('consequence.accounts')}
                query={accountsQuery}
                title={ErrorNoticeTitle.Accounts}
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
            firms: accountFirmOptions()
                .map(({ firmId, label }) => `${label} (${firmId})`)
                .join(', '),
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
    accounts: readonly ExistingAccountLabel[] | undefined;
    externalFirms: readonly ExternalFirmName[] | undefined;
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
            accounts === undefined ||
            externalFirms === undefined ||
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
                example={EXAMPLE_ACCOUNT_CSV}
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
                reference={<PlanCodesDialog />}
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
    accounts: readonly ExistingAccountLabel[] | undefined;
    isOutdated: boolean;
}) {
    const { t } = useText('propAccountPages.import');
    const api = useTRPC();
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    if (externalFirmsQuery.isError && externalFirmsQuery.data === undefined) {
        return (
            <QueryErrorNotice
                consequence={t('consequence.firms')}
                query={externalFirmsQuery}
                title={ErrorNoticeTitle.Firms}
            />
        );
    }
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

function columnTitle(t: ImportPageText['t'], column: ShownColumn): string {
    return t(`column.${column}`);
}

function CsvImportPanel<Column extends string, Value>({
    columns,
    commitError,
    describeColumn,
    example,
    info,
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
    const [fileName, setFileName] = useState<null | string>(null);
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
            setFileName(file.name);
            onTextChange(content);
        } catch {
            setFileError(t('file.unreadable', { name: file.name }));
        }
    };

    return (
        <section
            aria-labelledby={`${baseId}-heading`}
            className={`app-prop-accounts__import-${kind} flex flex-col gap-6`}
        >
            <ToolPanel
                actions={reference}
                contentClassName="gap-4"
                info={info}
                title={t(`heading.${kind}`)}
                titleId={`${baseId}-heading`}
            >
                <div>
                    <FieldLabel className="sr-only" htmlFor={fileId}>
                        {t(`file.upload.${kind}`)}
                    </FieldLabel>
                    <FilePicker
                        accept=".csv,.tsv,.txt,text/csv,text/plain"
                        buttonLabel={t('file.choose')}
                        className="[&>button]:min-h-24 [&>button]:justify-center"
                        disabled={isCommitting}
                        fileName={text === '' ? null : fileName}
                        id={fileId}
                        onFile={(file) => {
                            void readFile(file);
                        }}
                    />
                </div>
                <Field>
                    <FieldLabel htmlFor={textId}>{t('csvText')}</FieldLabel>
                    <Textarea
                        className="min-h-36"
                        disabled={isCommitting}
                        id={textId}
                        onChange={(event) => {
                            setFileError(null);
                            setFileName(null);
                            onTextChange(event.target.value);
                        }}
                        placeholder={t(`placeholder.${kind}`)}
                        spellCheck={false}
                        value={text}
                    />
                </Field>
                {fileError !== null && (
                    <QueryErrorNotice
                        message={fileError}
                        title={t('file.notLoaded')}
                    />
                )}
                {preview?.kind === CsvTableKind.Failed && (
                    <StatusRow
                        detail={sentenceOf(
                            describeCsvFailure(accountsText, preview.failure),
                        )}
                        title={t('notImportable')}
                        tone={StatusTone.Warn}
                    />
                )}
                {preview?.kind === CsvTableKind.Parsed && (
                    <PreviewTable
                        issueCount={issues.length}
                        kind={kind}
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
                <div className="flex flex-wrap items-center justify-end gap-2">
                    {preview !== null && payload === null && (
                        <p className="m-0 mr-auto text-sm text-ink-muted">
                            {t('fixIssues')}
                        </p>
                    )}
                    {text !== '' && (
                        <Button
                            disabled={isCommitting}
                            onClick={() => {
                                setFileError(null);
                                setFileName(null);
                                onTextChange('');
                            }}
                            type="button"
                            variant="outline"
                        >
                            {t('file.clear')}
                        </Button>
                    )}
                    <Button
                        disabled={!canCommit}
                        onClick={() => {
                            if (payload !== null) onCommit(payload);
                        }}
                        type="button"
                        variant={canCommit ? 'default' : 'outline'}
                    >
                        <FileUp />
                        {payload === null
                            ? t(`submit.${kind}`)
                            : t(`button.${kind}`, {
                                  count: payload.length,
                                  rows: String(payload.length),
                              })}
                    </Button>
                </div>
            </ToolPanel>
            <ColumnsCard
                columns={columns}
                describeColumn={describeColumn}
                example={example}
                kind={kind}
                required={required}
            />
        </section>
    );
}

function describeIssue(
    { t, writeError }: ImportPageText,
    issue: CsvIssue,
): string {
    const problem = writeError(issue.message);
    return issue.column === null
        ? t('preview.lineIssue', { problem })
        : t('preview.columnIssue', { column: issue.column, problem });
}

function PreviewTable<Column extends string, Value>({
    issueCount,
    kind,
    preview,
    shownColumns,
    warnings,
}: {
    issueCount: number;
    kind: ImportKind;
    preview: Extract<CsvPreview<Column, Value>, { kind: CsvTableKind.Parsed }>;
    shownColumns: readonly (Column & ShownColumn)[];
    warnings: readonly CsvIssue[];
}) {
    const text = useText('propAccountPages.import');
    const { t } = text;
    const rowsWithIssues = preview.rows.filter(
        (row) => row.issues.length > 0,
    ).length;
    const warningsByRow = Map.groupBy(warnings, (warning) => warning.rowNumber);
    const rowCount = preview.rows.length;
    const readText =
        rowsWithIssues === 0
            ? t(
                  kind === ImportKind.Accounts
                      ? 'preview.readReady'
                      : 'preview.readReadyBalances',
                  { rows: rowCount },
              )
            : t('preview.readWithIssues', {
                  affected: rowsWithIssues,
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
                        cell: ({ row: { original: row } }) =>
                            t('preview.lineNumber', {
                                line: String(row.rowNumber),
                            }),
                        header: t('preview.line'),
                        id: PreviewColumn.Line,
                        meta: { isRowHeader: true },
                    },
                    {
                        cell: ({ row: { original: row } }) =>
                            row.issues.length === 0 ? (
                                <div className="flex flex-col gap-1">
                                    <span className="flex items-center gap-1.5">
                                        <CircleCheck
                                            aria-hidden
                                            className="size-4 shrink-0"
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
                                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                                    {row.issues.map((issue, index) => (
                                        <li key={index}>
                                            {describeIssue(text, issue)}
                                        </li>
                                    ))}
                                </ul>
                            ),
                        header: t('preview.check'),
                        id: PreviewColumn.Check,
                        meta: {
                            cardPriority: DataTableCardPriority.Main,
                            isLongText: true,
                        },
                    },
                    ...shownColumns.map(
                        (column, index): DataTableColumn<PreviewRow> => ({
                            accessorFn: (row) => row.cells.get(column),
                            header: columnTitle(t, column),
                            id: column,
                            meta: {
                                cardPriority:
                                    index === 0
                                        ? DataTableCardPriority.Main
                                        : DataTableCardPriority.Detail,
                                isShortened: true,
                            },
                        }),
                    ),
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
    accounts: readonly SnapshotCsvAccount[] | undefined;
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
            accounts === undefined ||
            stored === undefined ||
            deferredText.trim() === ''
                ? null
                : previewSnapshotCsv(deferredText, accounts, stored),
        [deferredText, accounts, stored],
    );
    const warnings = useMemo(
        () =>
            preview === null || accounts === undefined
                ? NO_CSV_WARNINGS
                : snapshotCsvWarnings(preview, accounts),
        [preview, accounts],
    );

    if (stored === undefined && storedQuery.isError) {
        return (
            <QueryErrorNotice
                consequence={t('consequence.snapshots')}
                query={storedQuery}
                title={t('snapshotsLoadFailed')}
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
            <CsvImportPanel
                columns={SNAPSHOT_CSV_COLUMNS}
                commitError={bulkCreate.error?.message ?? null}
                describeColumn={(column) => columnHints[column]}
                example={EXAMPLE_SNAPSHOT_CSV}
                info={
                    <>
                        <p>{t('snapshotCheck.stages')}</p>
                        <p>{t('snapshotCheck.olderSnapshots')}</p>
                    </>
                }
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
