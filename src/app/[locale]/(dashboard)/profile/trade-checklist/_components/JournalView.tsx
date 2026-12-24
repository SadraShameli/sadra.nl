'use client';

import { ClipboardCheck, ClipboardList, Eye } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { z } from 'zod';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';
import type { Outcome } from '~/lib/trading/types';

import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { RelativeTime } from '~/components/RelativeTime';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { dateKey, filterAssessments } from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

import {
    assessmentLabel,
    GradeTile,
    MENTAL_FLAGS,
    type MentalFlag,
    OutcomeBadge,
} from './AssessmentBadges';
import { AssessmentDetailDialog } from './journal/AssessmentDetailDialog';
import {
    GRADES,
    isJournalFiltered,
    JournalFilters,
    type JournalFilterState,
} from './journal/JournalFilters';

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
    singleDate: null,
    windowIds: [],
};

const SINGLE_DATE_SCHEMA = z.iso.date();

interface JournalViewProperties {
    history: StoredAssessment[];
    plans: { id: string; name: string }[];
}

interface Row {
    createdAt: Date | string;
    grade: string;
    hasReadableMental: boolean;
    hasReadableNotes: boolean;
    hasReadableWindow: boolean;
    id: string;
    mentalFlags: MentalFlag[];
    notesSnippet: string;
    outcome: null | Outcome;
    outcomeR: null | number;
    score: number;
    windowLabel: null | string;
}

export function JournalView(properties: JournalViewProperties) {
    const router = useRouter();
    const searchParameters = useSearchParams();
    const state = useMemo(
        () =>
            parseStateFromUrl(new URLSearchParams(searchParameters.toString())),
        [searchParameters],
    );
    return (
        <JournalScreen
            {...properties}
            onStateChange={(next) => {
                const query = buildSearchParameters(next).toString();
                router.replace(query ? `?${query}` : '?', { scroll: false });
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
            />
        </PendingPage>
    );
}

function buildSearchParameters(state: JournalFilterState): URLSearchParams {
    const sp = new URLSearchParams();
    for (const g of state.grades) sp.append('grade', g);
    for (const o of state.outcomes) sp.append('outcome', o);
    for (const w of state.windowIds) sp.append('windowId', w);
    for (const s of state.setupTypes) sp.append('setupType', s);
    for (const p of state.planIds) sp.append('planId', p);
    for (const m of state.mentalFlags) sp.append('mental', m);
    if (state.query && state.query.trim().length > 0)
        sp.set('q', state.query.trim());
    if (state.dateFrom) sp.set('dateFrom', state.dateFrom);
    if (state.dateTo) sp.set('dateTo', state.dateTo);
    if (state.singleDate) sp.set('date', state.singleDate);
    return sp;
}

function ignoreChange(): void {
    return;
}

function JournalScreen({
    history,
    onStateChange,
    plans,
    state,
}: JournalViewProperties & {
    readonly onStateChange: (next: JournalFilterState) => void;
    readonly state: JournalFilterState;
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const displayDateTime = useDisplayDateTime();
    const [selectedId, setSelectedId] = useState<null | string>(null);

    const projected = useMemo(
        () =>
            history.map((r) => {
                const { context, finals, mental } = r.answers;
                const mentalFlags = MENTAL_FLAGS.filter(
                    (flag) => mental?.[flag] === true,
                );
                const notesSnippet = [finals?.notes, r.outcomeNotes ?? '']
                    .filter(Boolean)
                    .join(' · ');
                const windowLabel =
                    r.planSnapshot.windows.find(
                        (w) => w.id === context?.windowId,
                    )?.label ?? null;
                return {
                    componentScores: r.result.componentScores,
                    createdAt: r.createdAt,
                    grade: r.grade,
                    hasReadableMental: mental !== null,
                    hasReadableNotes: finals !== null,
                    hasReadableWindow:
                        context !== null &&
                        (context.windowId === null || windowLabel !== null),
                    id: r.id,
                    mentalFlags,
                    notesSnippet,
                    outcome: r.outcome,
                    outcomeNotes: r.outcomeNotes,
                    outcomeR: r.outcomeR,
                    planId: r.planId,
                    planSnapshotWindows: r.planSnapshot.windows,
                    score: r.score,
                    setupType: r.answers.state?.setupType ?? null,
                    windowId: context?.windowId ?? null,
                    windowLabel,
                };
            }),
        [history],
    );

    const filtered = useMemo(() => {
        const result = filterAssessments(projected, {
            dateFrom: state.dateFrom,
            dateTo: state.dateTo,
            grades: state.grades,
            mentalFlags: state.mentalFlags,
            outcomes: state.outcomes,
            planIds: state.planIds,
            query: state.query,
            setupTypes: state.setupTypes,
            windowIds: state.windowIds,
        });
        return state.singleDate
            ? result.filter((r) => dateKey(r.createdAt) === state.singleDate)
            : result;
    }, [projected, state]);

    const clear = () => onStateChange(UNFILTERED_JOURNAL);

    const hasFiltersActive = isJournalFiltered(state);

    const columns = useMemo<DataTableColumn<Row>[]>(
        () => [
            {
                accessorFn: (row) => -GRADES.indexOf(row.grade),
                cell: ({ row }) => <GradeTile grade={row.original.grade} />,
                header: t('shared.grade'),
                id: 'grade',
                meta: {
                    isRowHeader: true,
                    pending: () => <GradeTile grade="" />,
                },
            },
            {
                accessorKey: 'score',
                cell: ({ row }) => (
                    <span className="font-mono tabular-nums">
                        {format.decimal(row.original.score, 0)}
                        <span className="text-muted-foreground">/100</span>
                    </span>
                ),
                header: t('journal.score'),
                id: 'score',
            },
            {
                accessorFn: (row) => row.outcomeR,
                cell: ({ row }) =>
                    row.original.outcome === null ? (
                        <span className="text-muted-foreground">
                            {t('journal.outcomeOpen')}
                        </span>
                    ) : (
                        <OutcomeBadge
                            outcome={row.original.outcome}
                            outcomeR={row.original.outcomeR}
                        />
                    ),
                header: t('shared.outcome'),
                id: 'outcome',
            },
            {
                accessorFn: (row) => row.windowLabel,
                cell: ({ row }) =>
                    row.original.hasReadableWindow ? (
                        <span
                            className={cn(
                                'whitespace-nowrap',
                                row.original.windowLabel === null &&
                                    'text-muted-foreground',
                            )}
                        >
                            {row.original.windowLabel ??
                                t('journal.outsideWindow')}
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
                    row.original.hasReadableMental ? (
                        row.original.mentalFlags.length === 0 ? (
                            <span className="text-muted-foreground">
                                {t('journal.noMentalFlags')}
                            </span>
                        ) : (
                            <div className="flex flex-wrap gap-1">
                                {row.original.mentalFlags.map((flag) => (
                                    <Badge key={flag}>
                                        {t(`labels.mentalFlags.${flag}`)}
                                    </Badge>
                                ))}
                            </div>
                        )
                    ) : (
                        <UnreadableDetail />
                    ),
                header: t('journal.mentalFlags'),
                id: 'mental',
            },
            {
                cell: ({ row }) =>
                    row.original.notesSnippet ||
                    row.original.hasReadableNotes ? (
                        <p className="m-0 line-clamp-2 max-w-80 text-muted-foreground">
                            {row.original.notesSnippet || t('journal.noNotes')}
                        </p>
                    ) : (
                        <UnreadableDetail />
                    ),
                enableSorting: false,
                header: t('shared.notes'),
                id: 'notes',
            },
            {
                accessorFn: (r) => new Date(r.createdAt).getTime(),
                cell: ({ row }) => (
                    <RelativeTime
                        className="whitespace-nowrap text-muted-foreground"
                        value={row.original.createdAt}
                    />
                ),
                header: t('journal.when'),
                id: 'when',
            },
            rowActionsColumn<Row>({
                actionsOf: (row) => [
                    {
                        icon: Eye,
                        kind: RowActionKind.Select,
                        label: t('journal.view'),
                        onSelect: () => setSelectedId(row.id),
                    },
                ],
                labelOf: (row) =>
                    assessmentLabel({ format, t }, row, displayDateTime),
            }),
        ],
        [displayDateTime, format, t],
    );

    if (!isPending && history.length === 0) {
        return (
            <ToolPanel
                className="app-trade-checklist__journal-view"
                title={t('journal.assessments')}
            >
                <EmptyState
                    action={
                        <Button asChild>
                            <Link href={routes.tradeChecklist.index}>
                                <ClipboardCheck data-icon="inline-start" />
                                {t('shared.runChecklist')}
                            </Link>
                        </Button>
                    }
                    description={t('journal.emptyDescription')}
                    icon={ClipboardList}
                    title={t('shared.noAssessmentsYet')}
                />
            </ToolPanel>
        );
    }

    return (
        <ToolPanel
            className="app-trade-checklist__journal-view"
            description={
                isPending ? (
                    <SkeletonText />
                ) : (
                    t(
                        hasFiltersActive
                            ? 'journal.countFiltered'
                            : 'journal.count',
                        { shown: filtered.length, total: history.length },
                    )
                )
            }
            info={t('journal.filterInfo')}
            title={t('journal.assessments')}
        >
            <DataTable<Row>
                columns={columns}
                data={filtered}
                emptyState={
                    <EmptyState
                        description={t('journal.noMatchesDescription')}
                        icon={ClipboardList}
                        size={EmptyStateSize.Compact}
                        title={t('journal.noMatchesTitle')}
                    />
                }
                filterPlaceholder={t('journal.searchNotes')}
                hasExternalFilters={hasFiltersActive}
                headerActions={
                    <JournalFilters
                        onChange={onStateChange}
                        plans={plans}
                        rows={projected}
                        state={state}
                    />
                }
                initialSorting={NEWEST_FIRST}
                onResetFilters={clear}
                rowId={(r) => r.id}
                search={{
                    onChange: (query) =>
                        onStateChange({ ...state, query: query || null }),
                    value: state.query ?? '',
                }}
            />

            <AssessmentDetailDialog
                onClose={() => setSelectedId(null)}
                row={history.find(({ id }) => id === selectedId) ?? null}
            />
        </ToolPanel>
    );
}

function parseMulti(sp: URLSearchParams, key: string): string[] {
    const v = sp.getAll(key);
    return v.filter((x) => x.length > 0);
}

function parseStateFromUrl(sp: URLSearchParams): JournalFilterState {
    return {
        dateFrom: sp.get('dateFrom'),
        dateTo: sp.get('dateTo'),
        grades: parseMulti(sp, 'grade'),
        mentalFlags: parseMulti(
            sp,
            'mental',
        ) as JournalFilterState['mentalFlags'],
        outcomes: parseMulti(sp, 'outcome'),
        planIds: parseMulti(sp, 'planId'),
        query: sp.get('q'),
        setupTypes: parseMulti(sp, 'setupType'),
        singleDate: singleDateParameter(sp.get('date')),
        windowIds: parseMulti(sp, 'windowId'),
    };
}

function singleDateParameter(raw: null | string): null | string {
    const parsed = SINGLE_DATE_SCHEMA.safeParse(raw);
    return parsed.success ? parsed.data : null;
}

function UnreadableDetail() {
    const { t } = useText('tradeChecklist');
    return (
        <span className="whitespace-nowrap text-muted-foreground">
            {t('journal.unreadable')}
        </span>
    );
}
