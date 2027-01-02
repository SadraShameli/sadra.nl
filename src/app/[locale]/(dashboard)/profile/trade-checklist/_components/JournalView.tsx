'use client';

import { noop, useQueryClient } from '@tanstack/react-query';
import { ListChecks } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { MissingValue } from '~/components/MissingValue';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { RelativeTime } from '~/components/RelativeTime';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import {
    EmptyState,
    EmptyStatePanel,
    EmptyStateSize,
} from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { useLateWindow } from '~/components/useLateWindow';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { parseLocalDate } from '~/lib/localDate';
import { routes } from '~/lib/site/routes';
import { filterAssessments } from '~/lib/trading/analytics';
import { JournalDetail, type JournalEntry } from '~/lib/trading/JournalEntry';
import { planDateTime } from '~/lib/trading/planTime';
import type { WindowGroup } from '~/lib/trading/windowGroups';

import { assessmentLabel, OutcomeBadge } from './AssessmentBadges';
import {
    GRADES,
    isJournalFiltered,
    JournalFilters,
    type JournalFilterState,
} from './journal/JournalFilters';
import { useTradeDetails } from './journal/useTradeDetails';
import { loadDetailDialog } from './loadDetailDialog';
import { useShownTrades } from './useShownTrades';

const TYPING_PAUSE_MS = 250;

const HIDDEN_AT_FIRST = { mental: false };

const NEWEST_FIRST = [{ desc: true, id: 'when' }];

const UNFILTERED_JOURNAL: JournalFilterState = {
    dateFrom: null,
    dateTo: null,
    grades: [],
    mentalFlags: [],
    outcomes: [],
    planIds: [],
    query: null,
    setupTypes: [],
    windowKeys: [],
};

interface JournalViewProperties {
    history: JournalEntry[];
    plans: { id: string; name: string }[];
    windows: WindowGroup[];
}

interface Row extends JournalEntry {
    readonly notesSnippet: string;
}

export function JournalView(properties: JournalViewProperties) {
    const searchParameters = useSearchParams();
    const addressed = useMemo(
        () =>
            parseStateFromUrl(new URLSearchParams(searchParameters.toString())),
        [searchParameters],
    );
    const [query, setQuery] = useState(addressed.query);
    const [writtenQuery, setWrittenQuery] = useState(addressed.query);
    const [seenQuery, setSeenQuery] = useState(addressed.query);
    if (seenQuery !== addressed.query) {
        setSeenQuery(addressed.query);
        if (addressed.query !== writtenQuery) {
            setWrittenQuery(addressed.query);
            setQuery(addressed.query);
        }
    }
    const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(typing.current), []);
    const state = useMemo(() => ({ ...addressed, query }), [addressed, query]);
    const write = (next: JournalFilterState) => {
        const parameters = buildSearchParameters(next);
        setWrittenQuery(parameters.get('q'));
        window.history.replaceState(
            null,
            '',
            parameters.size === 0
                ? window.location.pathname
                : `?${parameters.toString()}`,
        );
    };
    return (
        <JournalScreen
            {...properties}
            onStateChange={(next) => {
                clearTimeout(typing.current);
                setQuery(next.query);
                if (next.query === null || next.query === query) write(next);
                else
                    typing.current = setTimeout(
                        () => write(next),
                        TYPING_PAUSE_MS,
                    );
            }}
            state={state}
        />
    );
}

export function PendingJournal() {
    return (
        <PendingPage>
            <JournalScreen
                history={[]}
                onStateChange={ignoreChange}
                plans={[]}
                state={UNFILTERED_JOURNAL}
                windows={[]}
            />
        </PendingPage>
    );
}

function buildSearchParameters(state: JournalFilterState): URLSearchParams {
    const sp = new URLSearchParams();
    for (const g of state.grades) sp.append('grade', g);
    for (const o of state.outcomes) sp.append('outcome', o);
    for (const w of state.windowKeys) sp.append('window', w);
    for (const s of state.setupTypes) sp.append('setupType', s);
    for (const p of state.planIds) sp.append('planId', p);
    for (const m of state.mentalFlags) sp.append('mental', m);
    if (state.query && state.query.trim().length > 0)
        sp.set('q', state.query.trim());
    if (state.dateFrom) sp.set('dateFrom', state.dateFrom);
    if (state.dateTo) sp.set('dateTo', state.dateTo);
    return sp;
}

function dateParameter(sp: URLSearchParams, key: string): null | string {
    const written = sp.get(key);
    return parseLocalDate(written) === undefined ? null : written;
}

function ignoreChange(): void {
    return;
}

function isReadable({ unreadable }: JournalEntry, detail: JournalDetail) {
    return !unreadable.includes(detail);
}

function JournalScreen({
    history,
    onStateChange,
    plans,
    state,
    windows,
}: JournalViewProperties & {
    readonly onStateChange: (next: JournalFilterState) => void;
    readonly state: JournalFilterState;
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const [selectedId, setSelectedId] = useState<null | string>(null);
    const { shown, showOutcome } = useShownTrades({
        history,
        total: history.length,
    });
    const queryClient = useQueryClient();
    const detailsOf = useTradeDetails();
    const selected = history.find(({ id }) => id === selectedId) ?? null;
    const { Part: DetailDialog } = useLateWindow(
        loadDetailDialog,
        selectedId,
        setSelectedId,
        null,
    );

    const rows = useMemo(
        () =>
            shown.history.map((trade): Row => ({
                ...trade,
                notesSnippet: [trade.notes, trade.outcomeNotes ?? '']
                    .filter(Boolean)
                    .join(' · '),
            })),
        [shown.history],
    );

    const filtered = useMemo(() => {
        return filterAssessments(rows, {
            dateFrom: state.dateFrom,
            dateTo: state.dateTo,
            grades: state.grades,
            mentalFlags: state.mentalFlags,
            outcomes: state.outcomes,
            planIds: state.planIds,
            query: state.query,
            setupTypes: state.setupTypes,
            windowKeys: state.windowKeys,
        });
    }, [rows, state]);

    const clear = () => onStateChange(UNFILTERED_JOURNAL);

    const hasFiltersActive = isJournalFiltered(state);

    const columns = useMemo<DataTableColumn<Row>[]>(
        () => [
            {
                accessorFn: (row) => -GRADES.indexOf(row.grade),
                cell: ({ row }) => (
                    <>
                        <span aria-hidden className="font-medium">
                            {row.original.grade}
                        </span>
                        <span className="sr-only">
                            {assessmentLabel(
                                { format, t },
                                row.original,
                                (value) => planDateTime(format, value),
                            )}
                        </span>
                    </>
                ),
                header: t('shared.grade'),
                id: 'grade',
                meta: {
                    isRowHeader: true,
                    pending: () => <SkeletonText className="w-6" />,
                },
            },
            {
                accessorFn: (row) => row.outcomeR,
                cell: ({ row }) =>
                    row.original.outcome === null ? (
                        <StatusBadge tone={StatusBadgeTone.Quiet}>
                            {t('journal.outcomeOpen')}
                        </StatusBadge>
                    ) : (
                        <OutcomeBadge
                            outcome={row.original.outcome}
                            outcomeR={row.original.outcomeR}
                        />
                    ),
                header: t('shared.outcome'),
                id: 'outcome',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    pending: () => (
                        <StatusBadge>
                            <SkeletonText className="w-10" />
                        </StatusBadge>
                    ),
                },
            },
            {
                accessorKey: 'score',
                cell: ({ row }) => format.number(row.original.score, 0),
                header: t('journal.score'),
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: (row) => new Date(row.createdAt).getTime(),
                cell: ({ row }) => (
                    <RelativeTime
                        text={planDateTime(format, row.original.createdAt)}
                        value={row.original.createdAt}
                    />
                ),
                header: t('journal.when'),
                id: 'when',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Date,
                },
            },
            {
                accessorFn: (row) => row.windowLabel,
                cell: ({ row }) =>
                    isReadable(row.original, JournalDetail.Window) ? (
                        <span
                            className={
                                row.original.windowLabel === null
                                    ? 'text-muted-foreground'
                                    : undefined
                            }
                        >
                            <bdi>
                                {row.original.windowLabel ??
                                    t('journal.outsideWindow')}
                            </bdi>
                        </span>
                    ) : (
                        <UnreadableDetail />
                    ),
                header: t('journal.window'),
                id: 'window',
            },
            {
                accessorFn: (row) => row.mentalFlags.length,
                cell: ({ row }) =>
                    isReadable(row.original, JournalDetail.Mental) ? (
                        row.original.mentalFlags.length === 0 ? (
                            <MissingValue />
                        ) : (
                            <span className="block max-w-48 whitespace-normal table-cards:max-w-none">
                                {row.original.mentalFlags
                                    .map((flag) =>
                                        t(`labels.mentalFlags.${flag}`),
                                    )
                                    .join(', ')}
                            </span>
                        )
                    ) : (
                        <UnreadableDetail />
                    ),
                header: t('journal.mentalFlags'),
                id: 'mental',
            },
            {
                accessorFn: (row) => row.notesSnippet,
                cell: ({ row }) =>
                    row.original.notesSnippet ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="line-clamp-1 text-muted-foreground table-cards:line-clamp-none">
                                    <bdi>{row.original.notesSnippet}</bdi>
                                </span>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-96 whitespace-normal">
                                <bdi>{row.original.notesSnippet}</bdi>
                            </TooltipContent>
                        </Tooltip>
                    ) : isReadable(row.original, JournalDetail.Notes) ? (
                        <MissingValue />
                    ) : (
                        <UnreadableDetail />
                    ),
                enableSorting: false,
                header: t('shared.notes'),
                id: 'notes',
                meta: { isLongText: true },
            },
        ],
        [format, t],
    );

    if (!isPending && history.length === 0) {
        return (
            <EmptyStatePanel
                action={
                    <Button asChild>
                        <Link href={routes.tradeChecklist.index}>
                            <ListChecks data-icon="inline-start" />
                            {t('shared.runChecklist')}
                        </Link>
                    </Button>
                }
                description={t('journal.emptyDescription')}
                icon={THING_ICON[Thing.Trade]}
                title={t('shared.noAssessmentsYet')}
            />
        );
    }

    return (
        <ToolPanel
            actions={
                hasFiltersActive && (
                    <span
                        className="text-sm text-muted-foreground tabular-nums"
                        role="status"
                    >
                        {t('journal.count', {
                            shown: filtered.length,
                            total: history.length,
                        })}
                    </span>
                )
            }
            className="app-trade-checklist__journal-view"
            title={t('journal.assessments')}
        >
            <DataTable<Row>
                areFiltersFolded
                columns={columns}
                data={filtered}
                emptyState={
                    <EmptyState
                        description={t('journal.noMatchesDescription')}
                        icon={THING_ICON[Thing.Trade]}
                        size={EmptyStateSize.Compact}
                        title={t('journal.noMatchesTitle')}
                    />
                }
                filterPlaceholder={t('journal.searchNotes')}
                hasExternalFilters={isJournalFiltered({
                    ...state,
                    query: null,
                })}
                headerActions={
                    <JournalFilters
                        onChange={onStateChange}
                        plans={plans}
                        state={state}
                        windows={windows}
                    />
                }
                initialColumnVisibility={HIDDEN_AT_FIRST}
                initialSorting={NEWEST_FIRST}
                onResetFilters={clear}
                onRowIntent={({ id }) =>
                    void queryClient.query(detailsOf(id)).catch(noop)
                }
                onRowOpen={(row) => setSelectedId(row.id)}
                rowId={(r) => r.id}
                search={{
                    onChange: (query) =>
                        onStateChange({ ...state, query: query || null }),
                    value: state.query ?? '',
                }}
                totalRows={history.length}
            />

            {DetailDialog !== null && (
                <DetailDialog
                    onClose={() => setSelectedId(null)}
                    onOutcome={showOutcome}
                    planName={
                        plans.find(({ id }) => id === selected?.planId)?.name
                    }
                    stored={selected}
                    trade={
                        shown.history.find(({ id }) => id === selectedId) ??
                        null
                    }
                />
            )}
        </ToolPanel>
    );
}

function parseMulti(sp: URLSearchParams, key: string): string[] {
    const v = sp.getAll(key);
    return v.filter((x) => x.length > 0);
}

function parseStateFromUrl(sp: URLSearchParams): JournalFilterState {
    const day = dateParameter(sp, 'date');
    return {
        dateFrom: day ?? dateParameter(sp, 'dateFrom'),
        dateTo: day ?? dateParameter(sp, 'dateTo'),
        grades: parseMulti(sp, 'grade'),
        mentalFlags: parseMulti(
            sp,
            'mental',
        ) as JournalFilterState['mentalFlags'],
        outcomes: parseMulti(sp, 'outcome'),
        planIds: parseMulti(sp, 'planId'),
        query: sp.get('q'),
        setupTypes: parseMulti(sp, 'setupType'),
        windowKeys: parseMulti(sp, 'window'),
    };
}

function UnreadableDetail() {
    const { t } = useText('tradeChecklist');
    return (
        <span className="whitespace-nowrap text-muted-foreground">
            {t('journal.unreadable')}
        </span>
    );
}
