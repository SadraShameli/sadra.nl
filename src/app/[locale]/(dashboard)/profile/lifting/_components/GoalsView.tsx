'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parseISO } from 'date-fns';
import { Check, Flag, Pause, Play, RotateCcw, Target } from 'lucide-react';
import { useMemo } from 'react';
import { toast } from 'sonner';

import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
import { NARROW_DATE_AFTER_NUMBER_CLASS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/tableSpacing';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { DisplayDate } from '~/components/DisplayDate';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    type RowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableDateRange } from '~/components/ui/data-table-date-range';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { DateSpan } from '~/components/ui/date-picker';
import { EmptyStatePanel, NoMatchesState } from '~/components/ui/empty-state';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
import { useToday } from '~/components/useToday';
import { Link } from '~/lib/i18n/navigation';
import { type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { calendarWeekStart } from '~/lib/lifting/localWeek';
import { GOAL_STATUS, type GoalStatus } from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { GoalCalendar } from './GoalCalendar';
import {
    currentGoalText,
    currentGoalValue,
    daysUntil,
    goalName,
    type GoalRow,
    type GoalState,
    goalStateOf,
    goalStateRank,
    goalStateText,
    goalTargetText,
} from './goalText';

const EXPECTED_GOALS = 5;

const STATE_TONES: Readonly<Record<GoalState, StatusBadgeTone>> = {
    achieved: StatusBadgeTone.Quiet,
    active: StatusBadgeTone.Neutral,
    failed: StatusBadgeTone.Failed,
    overdue: StatusBadgeTone.Attention,
    paused: StatusBadgeTone.Quiet,
};

const RUNNING_STATUSES: ReadonlySet<GoalStatus> = new Set([
    GOAL_STATUS.ACTIVE,
    GOAL_STATUS.PAUSED,
]);

interface ShownGoal extends GoalRow {
    readonly current: null | number;
    readonly daysLeft: number | undefined;
    readonly state: GoalState;
}

export function GoalsView() {
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const goalsQuery = useQuery(api.lifting.goal.list.queryOptions({}));
    const progress = useQuery(api.lifting.goal.progress.queryOptions());
    const training = useQuery(api.lifting.analytics.consistency.queryOptions());
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const today = useToday();
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const goals = useMemo<GoalRow[]>(
        () => goalsQuery.data ?? [],
        [goalsQuery.data],
    );

    const invalidate = () =>
        queryClient.invalidateQueries(api.lifting.goal.pathFilter());
    const markAchieved = useMutation(
        api.lifting.goal.markAchieved.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => {
                toast.success(t('goals.achieved'));
                void invalidate();
            },
        }),
    );
    const update = useMutation(
        api.lifting.goal.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => void invalidate(),
        }),
    );
    const remove = useMutation(
        api.lifting.goal.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => {
                toast.success(t('goals.deleted'));
                void invalidate();
            },
        }),
    );

    const exerciseNameById = useMemo(
        () =>
            new Map(
                goals.map(({ exerciseId, exerciseName }) => [
                    exerciseId ?? '',
                    exerciseName ?? t('goals.unassigned'),
                ]),
            ),
        [goals, t],
    );

    const rows = useMemo<ShownGoal[]>(
        () =>
            goals.map((goal) => ({
                ...goal,
                current: RUNNING_STATUSES.has(goal.status)
                    ? currentGoalValue(goal, {
                          progress: progress.data,
                          today,
                          training: training.data,
                      })
                    : null,
                daysLeft:
                    today !== undefined &&
                    goal.targetDate !== null &&
                    goal.status === GOAL_STATUS.ACTIVE
                        ? daysUntil(goal.targetDate, today)
                        : undefined,
                state: goalStateOf(goal, today),
            })),
        [goals, progress.data, today, training.data],
    );

    const columns = useMemo<DataTableColumn<ShownGoal>[]>(() => {
        const text = { format, t };
        const targetOf = ({ kind, targetValue }: GoalRow) =>
            goalTargetText(text, kind, targetValue, unitWeight);
        return [
            {
                ...labelColumn(format, (goal: GoalRow) => goalName(text, goal)),
                cell: ({ row: { original: goal } }) => (
                    <>
                        {t(`labels.goalKinds.${goal.kind}`)}
                        {goal.exerciseSlug && goal.exerciseName && (
                            <>
                                {', '}
                                <Link
                                    className="hover:underline"
                                    href={routes.lifting.exercise(
                                        goal.exerciseSlug,
                                    )}
                                >
                                    {goal.exerciseName}
                                </Link>
                            </>
                        )}
                    </>
                ),
                header: t('goals.goal'),
                id: 'goal',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: ({ kind }) => t(`labels.goalKinds.${kind}`),
                enableHiding: false,
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.kind'),
                id: 'kind',
            },
            {
                accessorFn: ({ exerciseId }) => exerciseId ?? '',
                enableGlobalFilter: false,
                enableHiding: false,
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.exercise'),
                id: 'exercise',
            },
            {
                accessorKey: 'targetValue',
                cell: ({ row }) => (
                    <span className="font-semibold">
                        {targetOf(row.original)}
                    </span>
                ),
                header: t('goals.target'),
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ current }) => current,
                cell: ({ row: { original: goal } }) =>
                    goal.current === null ? (
                        <MissingValue
                            reason={
                                RUNNING_STATUSES.has(goal.status)
                                    ? t(
                                          goal.kind === 'volume'
                                              ? 'goals.noPeriod'
                                              : 'goals.currentMissing',
                                      )
                                    : undefined
                            }
                        />
                    ) : (
                        currentGoalText(
                            text,
                            goal.kind,
                            goal.current,
                            unitWeight,
                        )
                    ),
                header: t('goals.current'),
                id: 'current',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ targetDate }) =>
                    targetDate ? parseISO(targetDate).getTime() : undefined,
                cell: ({ row: { original: goal } }) =>
                    goal.targetDate ? (
                        format.date(goal.targetDate)
                    ) : (
                        <MissingValue />
                    ),
                filterFn: DataTableFilterFunction.InNumberRange,
                header: t('goals.targetDate'),
                id: 'targetDate',
                meta: { kind: DataTableColumnKind.Date },
            },
            {
                accessorFn: ({ daysLeft }) => daysLeft,
                cell: ({ row }) => {
                    const days = row.original.daysLeft;
                    if (days === undefined) return <MissingValue />;
                    if (days === 0) return t('goals.dueToday');
                    return days > 0
                        ? t('goals.left', { days })
                        : t('goals.late', { days: -days });
                },
                header: t('goals.timeLeft'),
                id: 'timeLeft',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ state }) => goalStateText(text, state),
                cell: ({ row }) => (
                    <StatusBadge tone={STATE_TONES[row.original.state]}>
                        {goalStateText(text, row.original.state)}
                    </StatusBadge>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.status'),
                id: 'status',
                meta: { cardPriority: DataTableCardPriority.Main },
                sortFn: (first, second) =>
                    goalStateRank(first.original.state) -
                    goalStateRank(second.original.state),
            },
            {
                accessorFn: ({ createdAt }) => new Date(createdAt).getTime(),
                cell: ({ row }) => (
                    <DisplayDate value={row.original.createdAt} />
                ),
                header: t('goals.createdColumn'),
                id: 'created',
                meta: { kind: DataTableColumnKind.Date },
            },
            {
                accessorFn: ({ achievedAt }) =>
                    achievedAt ? new Date(achievedAt).getTime() : undefined,
                cell: ({ row }) =>
                    row.original.achievedAt ? (
                        <DisplayDate value={row.original.achievedAt} />
                    ) : (
                        <MissingValue />
                    ),
                header: t('goals.achievedOn'),
                id: 'achieved',
                meta: { kind: DataTableColumnKind.Date },
            },
            rowActionsColumn<ShownGoal>({
                actionsOf: (goal) => [
                    ...goalStatusActions(t, goal, {
                        onAchieve: () => markAchieved.mutate({ id: goal.id }),
                        onStatus: (status) =>
                            update.mutate({
                                exerciseId: goal.exerciseId,
                                id: goal.id,
                                kind: goal.kind,
                                status,
                                targetDate: goal.targetDate,
                                targetValue: goal.targetValue,
                            }),
                    }),
                    deleteRowAction({
                        description: t('goals.deleteDescription'),
                        onDelete: () => remove.mutate({ id: goal.id }),
                        title: t('goals.deleteTitle', {
                            goal: goalName(text, goal),
                            target: targetOf(goal),
                        }),
                    }),
                ],
                isPendingOf: () =>
                    markAchieved.isPending ||
                    update.isPending ||
                    remove.isPending,
                labelOf: (goal) => `${goalName(text, goal)} ${targetOf(goal)}`,
            }),
        ];
    }, [format, markAchieved, remove, t, unitWeight, update]);

    const notices = (
        <>
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadNotice noun={t('goals.noun')} query={goalsQuery} />
        </>
    );
    if (goalsQuery.isError && goalsQuery.data === undefined) {
        return <div className="flex flex-col gap-6">{notices}</div>;
    }
    if (goalsQuery.data?.length === 0) {
        return (
            <div className="flex flex-col gap-6">
                {notices}
                <EmptyStatePanel
                    description={t('goals.emptyDescription')}
                    icon={Target}
                    title={t('goals.emptyTitle')}
                />
            </div>
        );
    }

    const isLoading =
        goalsQuery.isPending ||
        settings.isPending ||
        progress.isPending ||
        training.isPending ||
        today === undefined;
    const counts = countGoals(goals);
    return (
        <div className="flex flex-col gap-6">
            {notices}
            <LoadNotice noun={t('nouns.goalProgress')} query={progress} />
            <LoadNotice noun={t('nouns.streaks')} query={training} />
            <StatStrip
                isLoading={goalsQuery.isPending}
                items={[
                    GOAL_STATUS.ACTIVE,
                    GOAL_STATUS.ACHIEVED,
                    GOAL_STATUS.FAILED,
                    GOAL_STATUS.PAUSED,
                ].map((status) => ({
                    id: status,
                    label: t(`labels.goalStatuses.${status}`),
                    value: format.count(counts[status]),
                }))}
            />
            <AchievementRate counts={counts} isLoading={goalsQuery.isPending} />
            <ToolPanel title={t('goals.allGoals')}>
                <DataTable<ShownGoal>
                    columns={columns}
                    data={rows}
                    emptyState={
                        <NoMatchesState icon={Target} noun={t('goals.noun')} />
                    }
                    filterPlaceholder={t('goals.search')}
                    headerActions={(table) => (
                        <>
                            <DataTableFacetSelect
                                column={table.getColumn('kind')}
                                label={t('shared.kind')}
                                placeholder={t('shared.allKinds')}
                            />
                            <DataTableFacetSelect
                                column={table.getColumn('exercise')}
                                format={(id) => exerciseNameById.get(id) ?? id}
                                label={t('shared.exercise')}
                                placeholder={t('shared.allExercises')}
                            />
                            <DataTableFacetSelect
                                column={table.getColumn('status')}
                                label={t('shared.status')}
                                placeholder={t('goals.allStatuses')}
                            />
                            <DataTableDateRange
                                column={table.getColumn('targetDate')}
                                label={t('goals.targetDate')}
                                placeholder={t('goals.anyTargetDate')}
                                span={DateSpan.Any}
                                weekStartsOn={calendarWeekStart(
                                    settings.data?.weekStart,
                                )}
                            />
                        </>
                    )}
                    initialColumnVisibility={{
                        created: false,
                        exercise: false,
                        kind: false,
                    }}
                    initialSorting={[{ desc: false, id: 'status' }]}
                    isLoading={isLoading}
                    rowId={(goal) => goal.id}
                    skeletonRows={EXPECTED_GOALS}
                    tableClassName={NARROW_DATE_AFTER_NUMBER_CLASS}
                />
            </ToolPanel>
            <GoalCalendar
                goals={goals}
                today={today}
                weekStartsOn={calendarWeekStart(settings.data?.weekStart)}
            />
        </div>
    );
}

function AchievementRate({
    counts: { achieved, failed },
    isLoading,
}: {
    readonly counts: Readonly<Record<GoalStatus, number>>;
    readonly isLoading: boolean;
}) {
    const { t } = useText('lifting');
    const ended = achieved + failed;
    const rate = ended === 0 ? 0 : Math.round((achieved / ended) * 100);
    return (
        <ToolPanel contentClassName="gap-3" title={t('goals.achievementRate')}>
            <span className="text-sm text-muted-foreground">
                {isLoading ? (
                    <SkeletonText className="w-64 max-w-full" />
                ) : ended === 0 ? (
                    t('goals.achievementRateMissing')
                ) : (
                    t('goals.achievementRateDetail', { achieved, ended, rate })
                )}
            </span>
            <Progress
                aria-label={t('goals.achievementRate')}
                value={isLoading ? 0 : rate}
            />
        </ToolPanel>
    );
}

function countGoals(
    goals: readonly GoalRow[],
): Readonly<Record<GoalStatus, number>> {
    const counts: Record<GoalStatus, number> = {
        achieved: 0,
        active: 0,
        failed: 0,
        paused: 0,
    };
    for (const { status } of goals) counts[status]++;
    return counts;
}

function goalStatusActions(
    t: Translator<'lifting'>,
    goal: GoalRow,
    {
        onAchieve,
        onStatus,
    }: {
        onAchieve: () => void;
        onStatus: (status: GoalStatus) => void;
    },
): RowAction[] {
    switch (goal.status) {
        case GOAL_STATUS.ACHIEVED:
        case GOAL_STATUS.FAILED: {
            return [
                {
                    icon: RotateCcw,
                    kind: RowActionKind.Select,
                    label: t('goals.reopen'),
                    onSelect: () => onStatus(GOAL_STATUS.ACTIVE),
                },
            ];
        }
        case GOAL_STATUS.ACTIVE: {
            return [
                {
                    icon: Check,
                    kind: RowActionKind.Select,
                    label: t('goals.markAchieved'),
                    onSelect: onAchieve,
                },
                {
                    icon: Pause,
                    kind: RowActionKind.Select,
                    label: t('goals.pause'),
                    onSelect: () => onStatus(GOAL_STATUS.PAUSED),
                },
                {
                    icon: Flag,
                    kind: RowActionKind.Select,
                    label: t('goals.markFailed'),
                    onSelect: () => onStatus(GOAL_STATUS.FAILED),
                },
            ];
        }
        case GOAL_STATUS.PAUSED: {
            return [
                {
                    icon: Play,
                    kind: RowActionKind.Select,
                    label: t('goals.resume'),
                    onSelect: () => onStatus(GOAL_STATUS.ACTIVE),
                },
            ];
        }
    }
}
