'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { addDays } from 'date-fns';
import { AlertCircle, ChevronDown, Download, StopCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { type ReactNode, useEffect, useId, useMemo, useState } from 'react';
import { toast } from 'sonner';

import type { RunId } from '~/lib/accounting/core/ids';
import type {
    ConversionResult,
    LedgerReference,
} from '~/lib/accounting/core/types';
import type { ImportEvent, Stage } from '~/lib/accounting/runner-types';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { LoadNotice } from '~/components/LoadedContent';
import { PanelErrorBoundary } from '~/components/PanelErrorBoundary';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { TabsStrip } from '~/components/TabsStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import { EmptyState } from '~/components/ui/empty-state';
import {
    Field,
    FieldError,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '~/components/ui/field';
import { FIELD_SURFACE_CLASS } from '~/components/ui/field-surface';
import { FilePicker } from '~/components/ui/file-picker';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { Label } from '~/components/ui/label';
import { SkeletonText } from '~/components/ui/skeleton';
import { Switch } from '~/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { useToday } from '~/components/useToday';
import {
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/index';
import { STAGES } from '~/lib/accounting/runner-types';
import { errorText } from '~/lib/i18n/ErrorText';
import { Link } from '~/lib/i18n/navigation';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import { localIsoDate, parseLocalDate } from '~/lib/localDate';
import { apiRoutes, routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { BookingsTable } from './BookingsTable';
import { CounterpartNameSelect } from './CounterpartNameSelect';
import { EventLog, type LogLine } from './EventLog';
import { NoConnectionPanel } from './NoConnectionPanel';
import { RecentImports } from './RecentImports';
import {
    MatchAuditTable,
    PerCounterpartTable,
    UnknownsTable,
} from './ResultTables';
import { RunFigures } from './RunFigures';
import { PostingQuestion, PostingReport, PostRunButton } from './RunPosting';
import { type StageState, StageStepper } from './StageStepper';
import { useActiveCredentials } from './useActiveCredentials';
import { useBookingEdits } from './useBookingEdits';
import { useImportStream } from './useImportStream';
import { type PostingCounts, useRunPosting } from './useRunPosting';

const ResultsCharts = dynamic(
    async () => {
        const charts = await import('./ResultsCharts');
        return charts.ResultsCharts;
    },
    {
        loading: PendingResultsCharts,
    },
);

const isFileSourceKind = (kind: string): boolean =>
    CredentialRegistry.instance.get(kind)?.transactionSourceKind === 'file';

enum ResultView {
    Audit = 'audit',
    Bookings = 'bookings',
    PerCounterpart = 'per-counterpart',
    Unknowns = 'unknowns',
}

enum SourceProblem {
    File = 'file',
    Payer = 'payer',
}

const RESULT_VIEWS = Object.values(ResultView);

interface LoadedFile {
    content: string;
    name: string;
}

const requiresPayer = (kind: string): boolean =>
    CredentialRegistry.instance.get(kind)?.requiresPayer === true;

async function loadFileContent(
    file: File,
    credentialId: string,
    setFileContents: (
        updater: (previous: Map<string, LoadedFile>) => Map<string, LoadedFile>,
    ) => void,
): Promise<void> {
    const content = await file.text();
    setFileContents((previous) =>
        new Map(previous).set(credentialId, { content, name: file.name }),
    );
}

const PLACEHOLDER_SOURCES = ['first', 'second'] as const;

const IDLE_STAGE_STATE = { status: 'idle' as const };

const startOfYear = (day: Date) => `${String(day.getFullYear())}-01-01`;

const SOURCE_LINE_CLASS =
    'flex min-h-9.5 items-center justify-between gap-3 md:min-h-8.5';

const dayAfter = (iso: string): string | undefined => {
    const date = parseLocalDate(iso);
    return date && localIsoDate(addDays(date, 1));
};

export function AccountingDashboard() {
    const t = useTranslations('accounting.runs.plan');
    const loads = useTranslations('accounting.labels.loads');
    const progressText = useTranslations('accounting.runs.progress');
    const label = useTranslations('accounting.labels');
    const { format, t: stageName } = useText('accounting.runs.log');
    const translateError = useErrorText();
    const {
        accounting,
        connections,
        isError: isConnectionsFailed,
        isLoading,
        source,
        sources,
    } = useActiveCredentials();
    const accountingCredentialId = accounting?.id ?? '';
    const startDateId = useId();
    const todayDate = useToday();
    const today = todayDate && localIsoDate(todayDate);
    const [isChecked, setIsChecked] = useState(false);

    const {
        isResolving: isStartDateResolving,
        latestDateQuery,
        setStartDate,
        startDate,
    } = useRunStartDate(accountingCredentialId, isLoading);
    const [result, setResult] = useState<ConversionResult | null>(null);
    const [runId, setRunId] = useState<null | RunId>(null);

    const stream = useImportStream<ImportEvent>();

    const [chosenSourceIds, setChosenSourceIds] = useState<null | string[]>(
        null,
    );
    const apiCredentialIds = chosenSourceIds ?? (source ? [source.id] : []);
    const [fileContents, setFileContents] = useState<Map<string, LoadedFile>>(
        new Map(),
    );
    const [payers, setPayers] = useState<Map<string, string>>(new Map());
    const changePayer = (id: string, payer: string | undefined) => {
        setPayers((previous) => {
            const next = new Map(previous);
            if (payer === undefined) next.delete(id);
            else next.set(id, payer);
            return next;
        });
    };
    const toggleSource = (id: string, isChecked: boolean) => {
        setChosenSourceIds(
            isChecked
                ? [...apiCredentialIds, id]
                : apiCredentialIds.filter((x) => x !== id),
        );
        if (isChecked) {
            return;
        }

        setPayers((previous) => {
            if (!previous.has(id)) return previous;
            const next = new Map(previous);
            next.delete(id);
            return next;
        });
        setFileContents((previous) => {
            if (!previous.has(id)) return previous;
            const next = new Map(previous);
            next.delete(id);
            return next;
        });
    };

    const stageState = useMemo<Record<Stage, StageState>>(() => {
        const init = Object.fromEntries(
            STAGES.map((id) => [id, IDLE_STAGE_STATE]),
        ) as Record<Stage, StageState>;
        for (const event of stream.events) {
            if (event.kind === 'stage') {
                init[event.stage] = {
                    durationMs: event.durationMs,
                    status: event.status,
                };
            }
        }
        return init;
    }, [stream.events]);

    const logLines = useMemo<LogLine[]>(() => {
        const out: LogLine[] = [];
        if (stream.events.length === 0) return out;
        let ts = Date.now();
        for (const event of stream.events) {
            ts += 1;
            if (event.kind === 'log') {
                out.push({
                    level: event.level,
                    message: translateError(event.message),
                    ts,
                });
            } else if (event.kind === 'stage') {
                const stage = stageName(`stages.${event.stage}`);
                const message = translateError(event.message ?? '');
                out.push({
                    level: 'info',
                    message:
                        event.status === 'started'
                            ? `▶ ${stage} ${message}`
                            : `✓ ${stage}${message ? `: ${message}` : ''}${
                                  event.durationMs
                                      ? ` (${DurationFormat.ms(format, event.durationMs)})`
                                      : ''
                              }`,
                    ts,
                });
            }
        }
        return out;
    }, [format, stageName, stream.events, translateError]);

    useEffect(() => {
        for (const event of stream.events) {
            if (event.kind === 'preview') {
                setResult(event.result);
            } else if (event.kind === 'run') {
                setRunId(event.runId);
            }
        }
    }, [stream.events]);

    const fileSourceIds = useMemo(
        () =>
            new Set(
                sources
                    .filter((s) => isFileSourceKind(s.kind))
                    .map((s) => s.id),
            ),
        [sources],
    );
    const payerSourceIds = useMemo(
        () =>
            new Set(
                sources.filter((s) => requiresPayer(s.kind)).map((s) => s.id),
            ),
        [sources],
    );
    if (!isLoading && !isConnectionsFailed && sources.length === 0)
        return <NoConnectionPanel role={CredentialRole.Transactions} />;

    const sourceProblems = new Map(
        apiCredentialIds.flatMap((id): [string, SourceProblem][] => {
            if (!fileSourceIds.has(id)) return [];
            if (!fileContents.has(id)) return [[id, SourceProblem.File]];
            return payerSourceIds.has(id) && !payers.has(id)
                ? [[id, SourceProblem.Payer]]
                : [];
        }),
    );
    const isStartDateWrong =
        startDate === undefined ||
        parseLocalDate(startDate) === undefined ||
        (today !== undefined && startDate > today);
    const isReady =
        !isStartDateWrong &&
        apiCredentialIds.length > 0 &&
        sourceProblems.size === 0;

    const handleRun = async () => {
        setIsChecked(!isReady);
        if (!isReady) return;
        setResult(null);
        setRunId(null);
        const selectedApiIds = apiCredentialIds.filter(
            (id) => !fileSourceIds.has(id),
        );
        const files = apiCredentialIds
            .filter((id) => fileSourceIds.has(id))
            .map((id) => ({
                content: fileContents.get(id)?.content ?? '',
                credentialId: id,
                payer: payers.get(id),
            }));
        await stream.start({
            body: JSON.stringify({
                accountingCredentialId: accountingCredentialId || undefined,
                apiCredentialIds: selectedApiIds,
                files,
                startDate,
            }),
            headers: { 'Content-Type': 'application/json' },
            method: 'POST',
            url: apiRoutes.accounting.run,
        });
    };
    const hasStarted = stream.running || stream.events.length > 0;

    return (
        <div className="flex flex-col gap-6">
            <Card>
                <CardContent className="flex flex-col gap-5">
                    <div className="grid items-start gap-5 md:grid-cols-[13rem_minmax(0,1fr)]">
                        <Field data-invalid={isChecked && isStartDateWrong}>
                            <FieldLabel htmlFor={startDateId}>
                                {t('startDate')}
                            </FieldLabel>
                            {isStartDateResolving ? (
                                <div
                                    aria-busy="true"
                                    className={cn(
                                        FIELD_SURFACE_CLASS,
                                        'flex h-10 items-center px-3 md:h-9',
                                    )}
                                >
                                    <SkeletonText />
                                    <span className="sr-only" role="status">
                                        {t('resolvingStart')}
                                    </span>
                                </div>
                            ) : (
                                <IsoDatePicker
                                    aria-invalid={isChecked && isStartDateWrong}
                                    id={startDateId}
                                    max={today}
                                    onChange={setStartDate}
                                    value={startDate}
                                />
                            )}
                            {isChecked && isStartDateWrong && (
                                <FieldError>
                                    {errorText('validation.enterDate')}
                                </FieldError>
                            )}
                            <LoadNotice
                                noun={loads('latestBooking')}
                                query={latestDateQuery}
                            />
                        </Field>

                        <FieldSet className="min-w-0 gap-3">
                            <FieldLegend
                                className="mb-3 data-[variant=label]:text-sm/snug"
                                variant="label"
                            >
                                {t('sources')}
                            </FieldLegend>
                            <LoadNotice
                                noun={loads('connections')}
                                query={connections}
                            />
                            {(isLoading || sources.length > 0) && (
                                <ul className="m-0 flex list-none flex-wrap items-start gap-3 p-0">
                                    {isLoading &&
                                        PLACEHOLDER_SOURCES.map((id) => (
                                            <SourceItem key={id}>
                                                <div
                                                    className={
                                                        SOURCE_LINE_CLASS
                                                    }
                                                >
                                                    <SkeletonText className="w-36" />
                                                    <SkeletonText className="w-8" />
                                                </div>
                                            </SourceItem>
                                        ))}
                                    {sources.map((s) => (
                                        <SourceOption
                                            file={fileContents.get(s.id)}
                                            isChecked={apiCredentialIds.includes(
                                                s.id,
                                            )}
                                            isFile={fileSourceIds.has(s.id)}
                                            isPayerNeeded={payerSourceIds.has(
                                                s.id,
                                            )}
                                            key={s.id}
                                            onFile={(file) => {
                                                void loadFileContent(
                                                    file,
                                                    s.id,
                                                    setFileContents,
                                                );
                                            }}
                                            onPayerChange={(payer) =>
                                                changePayer(s.id, payer)
                                            }
                                            onToggle={(isOn) =>
                                                toggleSource(s.id, isOn)
                                            }
                                            payer={payers.get(s.id)}
                                            problem={
                                                isChecked
                                                    ? sourceProblems.get(s.id)
                                                    : undefined
                                            }
                                            source={s}
                                        />
                                    ))}
                                </ul>
                            )}
                            {isChecked && apiCredentialIds.length === 0 && (
                                <FieldError>{t('noSource')}</FieldError>
                            )}
                        </FieldSet>
                    </div>
                    <div className="flex justify-end gap-2">
                        {stream.running ? (
                            <Button onClick={stream.abort} variant="outline">
                                <StopCircle /> {t('abort')}
                            </Button>
                        ) : null}
                        <Button
                            disabled={stream.running || isStartDateResolving}
                            onClick={handleRun}
                        >
                            <Download /> {t('run')}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {hasStarted && (
                <PanelErrorBoundary section={progressText('title')}>
                    <RunProgress
                        isRunning={stream.running}
                        lines={logLines}
                        state={stageState}
                    />
                </PanelErrorBoundary>
            )}

            {stream.error && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>{stream.error}</AlertDescription>
                </Alert>
            )}

            {result && (
                <ResultsView
                    accountingCredentialId={accountingCredentialId}
                    result={result}
                    runId={runId}
                    targetLabel={
                        accounting?.label ?? label('accountingBackend')
                    }
                />
            )}

            {!hasStarted && <RecentImports />}
        </div>
    );
}

function PendingResultsCharts() {
    const t = useTranslations('accounting.bookings.charts');
    return (
        <div aria-busy="true" className="grid gap-6 lg:grid-cols-2">
            <ToolPanel
                description={t('perDayDescription')}
                title={t('perDayTitle')}
            >
                <ChartSkeleton />
            </ToolPanel>
            <ToolPanel description={t('topDescription')} title={t('topTitle')}>
                <SkeletonText className="w-full" />
            </ToolPanel>
        </div>
    );
}

function ResultsView({
    accountingCredentialId,
    result,
    runId,
    targetLabel,
}: {
    accountingCredentialId: string;
    result: ConversionResult;
    runId: null | RunId;
    targetLabel: string;
}) {
    const t = useTranslations('accounting.runs.results');
    const pushText = useTranslations('accounting.runs.push');
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const isPostable = accountingCredentialId.length > 0;

    const { bookings, editBooking } = useBookingEdits(result.bookings, runId);
    const [view, setView] = useState(ResultView.Bookings);

    const ledgersQ = useQuery(
        api.accounting.ledgers.list.queryOptions(
            { credentialId: accountingCredentialId },
            { enabled: isPostable },
        ),
    );
    const rulesQ = useQuery(
        api.accounting.rules.list.queryOptions(
            { credentialId: accountingCredentialId },
            { enabled: isPostable },
        ),
    );
    const runQ = useQuery(
        api.accounting.runs.get.queryOptions(
            { id: runId ?? '' },
            { enabled: runId !== null },
        ),
    );
    const ledgerOptions = useMemo<LedgerReference[]>(
        () =>
            (ledgersQ.data ?? []).map((l) => ({
                id: l.externalId,
                label: `${l.code} ${l.description}`,
            })),
        [ledgersQ.data],
    );

    const handlePosted = async ({ failed, posted }: PostingCounts) => {
        if (failed > 0) toast.warning(pushText('partly', { failed, posted }));
        else if (posted > 0) toast.success(pushText('done', { posted }));
        await queryClient.invalidateQueries(api.accounting.runs.pathFilter());
    };
    const posting = useRunPosting({
        accountingCredentialId,
        bookings,
        onCompleted: (sent) => void handlePosted(sent),
        runId,
    });
    const hasBookingsLeft = posting.counts.posted < bookings.length;

    return (
        <div className="flex flex-col gap-6">
            <PanelErrorBoundary section={t('totals')}>
                <RunFigures
                    bookings={bookings}
                    findings={{
                        skipped: result.skippedCurrency + result.skippedNoBank,
                        unknownNames: result.unknowns.length,
                        unknownTransactions: result.unknowns.reduce(
                            (sum, { count }) => sum + count,
                            0,
                        ),
                    }}
                />
            </PanelErrorBoundary>
            <PanelErrorBoundary section={t('title')}>
                <ToolPanel
                    actions={
                        isPostable && hasBookingsLeft ? (
                            <PostRunButton
                                bookingCount={bookings.length}
                                posting={posting}
                                question={PostingQuestion.Post}
                                targetLabel={targetLabel}
                            />
                        ) : undefined
                    }
                    description={t('description')}
                    title={t('title')}
                >
                    {!isPostable && (
                        <StatusRow
                            actions={
                                <Button asChild size="sm" variant="outline">
                                    <Link href={routes.accounting.connections}>
                                        {t('openConnections')}
                                    </Link>
                                </Button>
                            }
                            title={t('connectionNeeded')}
                            tone={StatusTone.Warn}
                        />
                    )}
                    <LoadNotice noun={loads('rules')} query={rulesQ} />
                    <PostingReport posting={posting} />
                    {result.unknowns.length > 0 && (
                        <StatusRow
                            actions={
                                view === ResultView.Unknowns ? undefined : (
                                    <Button
                                        onClick={() =>
                                            setView(ResultView.Unknowns)
                                        }
                                        size="sm"
                                        type="button"
                                        variant="outline"
                                    >
                                        {t('showUnknowns')}
                                    </Button>
                                )
                            }
                            detail={t('unknownsDetail')}
                            title={t('unknownsTitle', {
                                count: result.unknowns.length,
                            })}
                            tone={StatusTone.Warn}
                        />
                    )}
                    {bookings.length === 0 && result.unknowns.length === 0 ? (
                        <EmptyState
                            description={t('emptyDescription')}
                            title={t('emptyTitle')}
                        />
                    ) : (
                        <Tabs
                            className="gap-4"
                            onValueChange={(next) =>
                                setView(
                                    RESULT_VIEWS.find(
                                        (v: string) => v === next,
                                    ) ?? ResultView.Bookings,
                                )
                            }
                            value={view}
                        >
                            <TabsStrip activeKey={view}>
                                <TabsList className="w-max">
                                    <TabsTrigger value={ResultView.Bookings}>
                                        {t('bookings', {
                                            count: String(bookings.length),
                                        })}
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value={ResultView.PerCounterpart}
                                    >
                                        {t('perCounterpart')}
                                    </TabsTrigger>
                                    <TabsTrigger value={ResultView.Audit}>
                                        {t('audit', {
                                            count: String(
                                                result.matches.length,
                                            ),
                                        })}
                                    </TabsTrigger>
                                    <TabsTrigger value={ResultView.Unknowns}>
                                        {t('unknowns', {
                                            count: String(
                                                result.unknowns.length,
                                            ),
                                        })}
                                    </TabsTrigger>
                                </TabsList>
                            </TabsStrip>
                            <TabsContent value={ResultView.Bookings}>
                                {bookings.length === 0 ? (
                                    <EmptyState title={t('noBookings')} />
                                ) : (
                                    <BookingsTable
                                        bookingLocks={runQ.data?.bookingLocks}
                                        bookings={bookings}
                                        credentialId={accountingCredentialId}
                                        ledgerOptions={ledgerOptions}
                                        onEdit={(txnId, patch) =>
                                            void editBooking(txnId, patch)
                                        }
                                        postings={posting.byTxnId}
                                        rules={rulesQ.data ?? []}
                                    />
                                )}
                            </TabsContent>
                            <TabsContent value={ResultView.PerCounterpart}>
                                <PerCounterpartTable result={result} />
                            </TabsContent>
                            <TabsContent value={ResultView.Audit}>
                                <MatchAuditTable result={result} />
                            </TabsContent>
                            <TabsContent value={ResultView.Unknowns}>
                                <UnknownsTable
                                    credentialId={
                                        isPostable
                                            ? accountingCredentialId
                                            : undefined
                                    }
                                    ledgerOptions={
                                        isPostable ? ledgerOptions : undefined
                                    }
                                    result={result}
                                />
                            </TabsContent>
                        </Tabs>
                    )}
                </ToolPanel>
            </PanelErrorBoundary>
            {result.bookings.length > 0 && (
                <PanelErrorBoundary section={t('charts')}>
                    <ResultsCharts result={result} />
                </PanelErrorBoundary>
            )}
        </div>
    );
}

function RunProgress({
    isRunning,
    lines,
    state,
}: {
    readonly isRunning: boolean;
    readonly lines: LogLine[];
    readonly state: Record<Stage, StageState>;
}) {
    const t = useTranslations('accounting.runs.progress');
    const [choice, setChoice] = useState<boolean | null>(null);
    const hasProblem = lines.some((line) => line.level !== 'info');
    return (
        <Collapsible
            asChild
            className="group/log"
            onOpenChange={setChoice}
            open={choice ?? (isRunning || hasProblem)}
        >
            <ToolPanel
                actions={
                    <CollapsibleTrigger asChild>
                        <Button size="sm" type="button" variant="outline">
                            {t('log')}
                            <ChevronDown
                                aria-hidden
                                className="size-3.5 transition-transform group-data-[state=open]/log:rotate-180 motion-reduce:transition-none"
                            />
                        </Button>
                    </CollapsibleTrigger>
                }
                title={t('title')}
            >
                <StageStepper
                    stages={STAGES.map((id) => ({
                        id,
                        label: t(`stages.${id}`),
                    }))}
                    state={state}
                />
                <CollapsibleContent>
                    <EventLog lines={lines} />
                </CollapsibleContent>
            </ToolPanel>
        </Collapsible>
    );
}

function SourceItem({ children }: { readonly children: ReactNode }) {
    return (
        <li className="flex max-w-full min-w-0 flex-col gap-3 rounded-md border border-line-hover bg-background px-3 max-md:w-full">
            {children}
        </li>
    );
}

function SourceOption({
    file,
    isChecked,
    isFile,
    isPayerNeeded,
    onFile,
    onPayerChange,
    onToggle,
    payer,
    problem,
    source,
}: {
    readonly file: LoadedFile | undefined;
    readonly isChecked: boolean;
    readonly isFile: boolean;
    readonly isPayerNeeded: boolean;
    readonly onFile: (file: File) => void;
    readonly onPayerChange: (payer: string | undefined) => void;
    readonly onToggle: (isChecked: boolean) => void;
    readonly payer: string | undefined;
    readonly problem: SourceProblem | undefined;
    readonly source: { readonly id: string; readonly label: string };
}) {
    const t = useTranslations('accounting.runs.plan');
    return (
        <SourceItem>
            <Label
                className={cn(
                    SOURCE_LINE_CLASS,
                    'cursor-pointer font-normal text-ink',
                )}
            >
                <span className="min-w-0 py-1.5 wrap-anywhere">
                    {source.label}
                </span>
                <Switch checked={isChecked} onCheckedChange={onToggle} />
            </Label>
            {isChecked && isFile && (
                <FilePicker
                    accept=".csv"
                    aria-invalid={problem === SourceProblem.File}
                    buttonLabel={t(file ? 'changeCsv' : 'chooseCsv')}
                    className="pb-3"
                    fileName={file?.name ?? null}
                    id={`source-file-${source.id}`}
                    onFile={onFile}
                />
            )}
            {isChecked && isPayerNeeded && (
                <div className="pb-3">
                    <CounterpartNameSelect
                        label={t('payingFirm')}
                        onChange={onPayerChange}
                        value={payer}
                    />
                </div>
            )}
            {problem !== undefined && (
                <FieldError className="pb-3">
                    {t(`problems.${problem}`)}
                </FieldError>
            )}
        </SourceItem>
    );
}

function useRunStartDate(
    accountingCredentialId: string,
    isConnectionsLoading: boolean,
) {
    const api = useTRPC();
    const today = useToday();
    const latestDateQ = useQuery(
        api.accounting.mutations.latestDate.queryOptions(
            { credentialId: accountingCredentialId },
            { enabled: !!accountingCredentialId },
        ),
    );
    const [chosenStartDate, setChosenStartDate] = useState<null | string>(null);
    const latest = latestDateQ.data;
    const isUnknown = latestDateQ.isError && latest === undefined;
    const suggestedStartDate = isUnknown
        ? undefined
        : ((latest ? dayAfter(latest) : undefined) ??
          (today && startOfYear(today)));
    return {
        isResolving:
            isConnectionsLoading ||
            today === undefined ||
            (!!accountingCredentialId && latestDateQ.isPending),
        latestDateQuery: latestDateQ,
        setStartDate: setChosenStartDate,
        startDate: chosenStartDate ?? suggestedStartDate,
    };
}
