'use client';

import { useQuery } from '@tanstack/react-query';
import {
    AlertCircle,
    CalendarDays,
    ChevronDown,
    RefreshCw,
    Send,
    StopCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { type ReactNode, useEffect, useId, useMemo, useState } from 'react';
import { toast } from 'sonner';

import type { RunId } from '~/lib/accounting/core/ids';
import type {
    ConversionResult,
    LedgerReference,
} from '~/lib/accounting/core/types';
import type { CredentialDescriptor } from '~/lib/accounting/credentials/index';
import type { ImportEvent, Stage } from '~/lib/accounting/runner-types';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { LoadNotice } from '~/components/LoadedContent';
import { PanelErrorBoundary } from '~/components/PanelErrorBoundary';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { Calendar } from '~/components/ui/calendar';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import { FieldLegend, FieldSet } from '~/components/ui/field';
import { FilePicker } from '~/components/ui/file-picker';
import { FILTER_CONTROL_CLASS } from '~/components/ui/filter-control';
import { Label } from '~/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { SkeletonText } from '~/components/ui/skeleton';
import { Switch } from '~/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { useToday } from '~/components/useToday';
import {
    CredentialRegistry,
    CredentialRole,
} from '~/lib/accounting/credentials/index';
import { STAGES } from '~/lib/accounting/runner-types';
import { Link } from '~/lib/i18n/navigation';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import { localIsoDate } from '~/lib/localDate';
import { apiRoutes, routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { CounterpartNameSelect } from './CounterpartNameSelect';
import { EventLog, type LogLine } from './EventLog';
import { NoConnectionPanel } from './NoConnectionPanel';
import { PushPanel } from './PushPanel';
import {
    BookingsTable,
    MatchAuditTable,
    PerCounterpartTable,
    TotalPanel,
    UnknownsTable,
} from './ResultTables';
import { type StageState, StageStepper } from './StageStepper';
import { useActiveCredentials } from './useActiveCredentials';
import { useBookingEdits } from './useBookingEdits';
import { useImportStream } from './useImportStream';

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

const SOURCE_LINE_CLASS = 'flex h-9.5 items-center justify-between gap-3';

const START_DATE_TRIGGER_CLASS = cn(
    FILTER_CONTROL_CLASS,
    'h-10 w-full justify-between gap-2 px-3 text-sm font-normal',
);

const parseIsoDate = (iso: string): Date | undefined => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return undefined;
    const [, y, m, d] = match;
    return new Date(Number(y), Number(m) - 1, Number(d));
};

const dayAfter = (iso: string): string | undefined => {
    const date = parseIsoDate(iso);
    if (!date) return undefined;
    date.setDate(date.getDate() + 1);
    return localIsoDate(date);
};

export function AccountingDashboard() {
    const t = useTranslations('accounting.runs.plan');
    const loads = useTranslations('accounting.labels.loads');
    const progressText = useTranslations('accounting.runs.progress');
    const pushText = useTranslations('accounting.runs.push');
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
    const startDateLabelId = useId();

    const {
        isResolving: isStartDateResolving,
        isUnknown: isStartDateUnknown,
        latestDateQuery,
        setStartDate,
        startDate,
    } = useRunStartDate(accountingCredentialId, isLoading);
    const [result, setResult] = useState<ConversionResult | null>(null);
    const [runId, setRunId] = useState<null | RunId>(null);
    const [pushOpen, setPushOpen] = useState(false);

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

    const isMissingFileContent = apiCredentialIds.some(
        (id) =>
            fileSourceIds.has(id) &&
            (!fileContents.has(id) ||
                (payerSourceIds.has(id) && !payers.has(id))),
    );
    const isRunDisabled =
        stream.running ||
        isStartDateResolving ||
        isStartDateUnknown ||
        startDate === undefined ||
        apiCredentialIds.length === 0 ||
        isMissingFileContent;

    const handleRun = async () => {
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

    return (
        <div className="flex flex-col gap-6">
            <ToolPanel
                actions={
                    <>
                        {stream.running ? (
                            <Button onClick={stream.abort} variant="outline">
                                <StopCircle className="size-4" /> {t('abort')}
                            </Button>
                        ) : null}
                        <Button disabled={isRunDisabled} onClick={handleRun}>
                            <RefreshCw className="size-4" /> {t('run')}
                        </Button>
                    </>
                }
                title={t('title')}
            >
                <div className="grid items-start gap-5 md:grid-cols-[13rem_minmax(0,1fr)]">
                    <div
                        aria-labelledby={startDateLabelId}
                        className="flex flex-col gap-2"
                        role="group"
                    >
                        <span
                            className="text-sm font-medium text-ink"
                            id={startDateLabelId}
                        >
                            {t('startDate')}
                        </span>
                        <StartDatePicker
                            isLoading={isStartDateResolving}
                            onChange={setStartDate}
                            value={startDate}
                        />
                        <LoadNotice
                            noun={loads('latestBooking')}
                            query={latestDateQuery}
                        />
                    </div>

                    <FieldSet className="min-w-0 gap-2">
                        <FieldLegend className="mb-2" variant="label">
                            {t('sources')}
                        </FieldLegend>
                        <LoadNotice
                            noun={loads('connections')}
                            query={connections}
                        />
                        {(isLoading || sources.length > 0) && (
                            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,12rem),1fr))] items-start gap-3 p-0">
                                {isLoading &&
                                    PLACEHOLDER_SOURCES.map((id) => (
                                        <SourceItem key={id}>
                                            <div className={SOURCE_LINE_CLASS}>
                                                <SkeletonText />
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
                                        isPayerNeeded={payerSourceIds.has(s.id)}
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
                                        onToggle={(isChecked) =>
                                            toggleSource(s.id, isChecked)
                                        }
                                        payer={payers.get(s.id)}
                                        source={s}
                                    />
                                ))}
                            </ul>
                        )}
                    </FieldSet>
                </div>
            </ToolPanel>

            {(stream.running || stream.events.length > 0) && (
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
                    accountingDescriptor={
                        accounting
                            ? CredentialRegistry.instance.get(accounting.kind)
                            : undefined
                    }
                    onPushedComplete={async (s) => {
                        if (s.failed > 0) {
                            toast.warning(
                                pushText('partly', {
                                    failed: String(s.failed),
                                    posted: String(s.posted),
                                }),
                            );
                        } else if (s.posted > 0) {
                            toast.success(
                                pushText('done', { posted: s.posted }),
                            );
                        }
                    }}
                    pushOpen={pushOpen}
                    result={result}
                    runId={runId}
                    setPushOpen={setPushOpen}
                />
            )}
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
    accountingDescriptor,
    onPushedComplete,
    pushOpen,
    result,
    runId,
    setPushOpen,
}: {
    accountingCredentialId: string;
    accountingDescriptor: CredentialDescriptor | undefined;
    onPushedComplete: (s: { failed: number; posted: number }) => Promise<void>;
    pushOpen: boolean;
    result: ConversionResult;
    runId: null | RunId;
    setPushOpen: (isOpen: boolean) => void;
}) {
    const t = useTranslations('accounting.runs.results');
    const pushText = useTranslations('accounting.runs.push');
    const label = useTranslations('accounting.labels');
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const isPostable =
        accountingCredentialId.length > 0 &&
        accountingDescriptor?.role === CredentialRole.Accounting;
    const targetLabel =
        accountingDescriptor?.label ?? label('accountingBackend');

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
    const ledgerOptions = useMemo<LedgerReference[]>(
        () =>
            (ledgersQ.data ?? []).map((l) => ({
                id: l.externalId,
                label: `${l.code} ${l.description}`,
            })),
        [ledgersQ.data],
    );

    return (
        <div className="flex flex-col gap-6">
            <PanelErrorBoundary section={t('totals')}>
                <TotalPanel result={result} />
            </PanelErrorBoundary>
            <PanelErrorBoundary section={t('title')}>
                <ToolPanel
                    actions={
                        <Dialog onOpenChange={setPushOpen} open={pushOpen}>
                            <DialogTrigger asChild>
                                <Button
                                    disabled={
                                        !isPostable ||
                                        bookings.length === 0 ||
                                        !runId
                                    }
                                >
                                    <Send className="size-4" />{' '}
                                    {pushText('postTo', {
                                        target: targetLabel,
                                    })}
                                </Button>
                            </DialogTrigger>
                            <DialogContent
                                className={cn('max-w-3xl sm:max-w-3xl')}
                            >
                                <DialogHeader>
                                    <DialogTitle>
                                        {pushText('title', {
                                            target: targetLabel,
                                        })}
                                    </DialogTitle>
                                </DialogHeader>
                                <PushPanel
                                    accountingCredentialId={
                                        accountingCredentialId || null
                                    }
                                    bookings={bookings}
                                    onCompleted={(s) =>
                                        void onPushedComplete(s)
                                    }
                                    runId={runId}
                                    targetLabel={targetLabel}
                                />
                            </DialogContent>
                        </Dialog>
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
                            onValueChange={(next) =>
                                setView(
                                    RESULT_VIEWS.find(
                                        (v: string) => v === next,
                                    ) ?? ResultView.Bookings,
                                )
                            }
                            value={view}
                        >
                            <TabsList>
                                <TabsTrigger value={ResultView.Bookings}>
                                    {t('bookings', {
                                        count: String(bookings.length),
                                    })}
                                </TabsTrigger>
                                <TabsTrigger value={ResultView.PerCounterpart}>
                                    {t('perCounterpart')}
                                </TabsTrigger>
                                <TabsTrigger value={ResultView.Audit}>
                                    {t('audit', {
                                        count: String(result.matches.length),
                                    })}
                                </TabsTrigger>
                                <TabsTrigger value={ResultView.Unknowns}>
                                    {t('unknowns', {
                                        count: String(result.unknowns.length),
                                    })}
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent
                                className="mt-4"
                                value={ResultView.Bookings}
                            >
                                <BookingsTable
                                    bookings={bookings}
                                    credentialId={accountingCredentialId}
                                    ledgerOptions={ledgerOptions}
                                    onEdit={(txnId, patch) =>
                                        void editBooking(txnId, patch)
                                    }
                                    rules={rulesQ.data ?? []}
                                />
                            </TabsContent>
                            <TabsContent
                                className="mt-4"
                                value={ResultView.PerCounterpart}
                            >
                                <PerCounterpartTable result={result} />
                            </TabsContent>
                            <TabsContent
                                className="mt-4"
                                value={ResultView.Audit}
                            >
                                <MatchAuditTable result={result} />
                            </TabsContent>
                            <TabsContent
                                className="mt-4"
                                value={ResultView.Unknowns}
                            >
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
        <li className="flex min-w-0 flex-col gap-3 rounded-md border border-line bg-background px-3 transition-colors hover:border-line-hover">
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
                <span className="truncate">{source.label}</span>
                <Switch checked={isChecked} onCheckedChange={onToggle} />
            </Label>
            {isChecked && isFile && (
                <FilePicker
                    accept=".csv"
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
        </SourceItem>
    );
}

function StartDatePicker({
    isLoading,
    onChange,
    value,
}: {
    isLoading: boolean;
    onChange: (iso: string) => void;
    value: string | undefined;
}) {
    const { format, t } = useText('accounting.runs.plan');
    const [open, setOpen] = useState(false);
    const today = useToday();
    const date = value === undefined ? undefined : parseIsoDate(value);
    return (
        <Popover onOpenChange={setOpen} open={open}>
            <PopoverTrigger asChild>
                <Button
                    aria-busy={isLoading || undefined}
                    className={START_DATE_TRIGGER_CLASS}
                    disabled={isLoading}
                    type="button"
                    variant="outline"
                >
                    {isLoading ? (
                        <>
                            <SkeletonText />
                            <span className="sr-only" role="status">
                                {t('resolvingStart')}
                            </span>
                        </>
                    ) : date ? (
                        format.date(date)
                    ) : (
                        t('pickDate')
                    )}
                    <CalendarDays className="ml-auto size-4 text-ink-muted" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <Calendar
                    captionLayout="dropdown"
                    disabled={today && { after: today }}
                    mode="single"
                    onSelect={(picked) => {
                        if (!picked) return;
                        onChange(localIsoDate(picked));
                        setOpen(false);
                    }}
                    selected={date}
                />
            </PopoverContent>
        </Popover>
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
    const suggestedStartDate =
        (latest ? dayAfter(latest) : undefined) ??
        (today && startOfYear(today));
    return {
        isResolving:
            isConnectionsLoading ||
            today === undefined ||
            (!!accountingCredentialId && latestDateQ.isPending),
        isUnknown:
            latestDateQ.isError &&
            latestDateQ.data === undefined &&
            chosenStartDate === null,
        latestDateQuery: latestDateQ,
        setStartDate: setChosenStartDate,
        startDate: chosenStartDate ?? suggestedStartDate,
    };
}
