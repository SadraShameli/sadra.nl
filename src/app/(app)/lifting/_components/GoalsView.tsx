'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    differenceInCalendarDays,
    isBefore,
    parseISO,
    startOfDay,
    subDays,
} from 'date-fns';
import {
    CalendarClock,
    CalendarRange,
    CalendarX,
    Check,
    CircleCheck,
    Flag,
    type LucideIcon,
    Pause,
    Play,
    Plus,
    RotateCcw,
    Target,
} from 'lucide-react';
import Link from 'next/link';
import {
    type ComponentProps,
    useCallback,
    useId,
    useMemo,
    useState,
} from 'react';
import { labelDayButton, type Modifiers } from 'react-day-picker';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
    DayHeatmap,
    DayHeatmapSkeleton,
    type HeatmapDays,
    heatmapDays,
} from '~/app/(app)/lifting/_components/shared/DayHeatmap';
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
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Calendar, CalendarDayButton } from '~/components/ui/calendar';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableDateRange } from '~/components/ui/data-table-date-range';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { DatePicker } from '~/components/ui/date-picker';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Progress } from '~/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { Skeleton } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { formatDisplayDate } from '~/lib/format';
import { WeightUnit } from '~/lib/lifting/format';
import { type CreateGoalInput, goalInputSchema } from '~/lib/lifting/schemas';
import {
    GOAL_KIND_VALUES,
    GOAL_STATUS,
    GOAL_STATUS_VALUES,
    type GoalKind,
    type GoalStatus,
    type UnitWeight,
    type WeekStart,
} from '~/lib/lifting/types';
import { localIsoDate } from '~/lib/localDate';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type GoalRow = RouterOutputs['lifting']['goal']['list'][number];

const EXERCISE_NONE = '__none__';

const STATUS_LABEL: Record<GoalStatus, string> = {
    achieved: 'Achieved',
    active: 'Active',
    failed: 'Failed',
    paused: 'Paused',
};

const KIND_LABEL: Record<GoalKind, string> = {
    bodyweight: 'Bodyweight',
    onerepmax: '1RM',
    rep_pr: 'Rep PR',
    streak: 'Streak',
    volume: 'Volume',
    weekly_frequency: 'Weekly freq.',
};

const WEIGHT_KIND: ReadonlySet<GoalKind> = new Set([
    'bodyweight',
    'onerepmax',
    'volume',
]);

function formatGoalTarget(
    kind: GoalKind,
    value: number,
    unitWeight: UnitWeight,
): string {
    if (WEIGHT_KIND.has(kind)) return WeightUnit.format(value, unitWeight);
    if (kind === 'rep_pr') return `${value} reps`;
    if (kind === 'weekly_frequency') return `${value} /wk`;
    return kind === 'streak' ? `${value} wk` : String(value);
}

const HEATMAP_PAST_DAYS = 364;

enum GoalCalendarMarker {
    Achieved = 'achieved',
    TargetOverdue = 'targetOverdue',
    TargetUpcoming = 'targetUpcoming',
}

const GOAL_CALENDAR_MARKERS: readonly {
    readonly icon: LucideIcon;
    readonly label: string;
    readonly marker: GoalCalendarMarker;
}[] = [
    {
        icon: CircleCheck,
        label: 'Achieved',
        marker: GoalCalendarMarker.Achieved,
    },
    {
        icon: CalendarClock,
        label: 'Target upcoming',
        marker: GoalCalendarMarker.TargetUpcoming,
    },
    {
        icon: CalendarX,
        label: 'Target overdue',
        marker: GoalCalendarMarker.TargetOverdue,
    },
];

type CalendarMarkers = Record<GoalCalendarMarker, Date[]>;

interface Stats {
    achieved: number;
    active: number;
    failed: number;
    paused: number;
    total: number;
}

export function GoalsView() {
    const api = useTRPC();
    const formId = useId();
    const queryClient = useQueryClient();
    const goalsQuery = useQuery(api.lifting.goal.list.queryOptions({}));
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const isClient = useIsClient();
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const goals = useMemo<GoalRow[]>(
        () => goalsQuery.data ?? [],
        [goalsQuery.data],
    );

    const invalidate = () =>
        queryClient.invalidateQueries(api.lifting.goal.list.pathFilter());
    const create = useMutation(
        api.lifting.goal.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => {
                toast.success('Goal created');
                void invalidate();
            },
        }),
    );
    const markAchieved = useMutation(
        api.lifting.goal.markAchieved.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => {
                toast.success('Goal achieved, nice work.');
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
                toast.success('Goal deleted');
                void invalidate();
            },
        }),
    );

    const newGoalForm = useForm<CreateGoalInput>({
        defaultValues: {
            kind: 'onerepmax',
            targetDate: null,
            targetValue: 0,
        },
        resolver: zodResolver(goalInputSchema),
    });
    const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());

    const stats = useMemo(() => computeStats(goals), [goals]);
    const calendarMarkers = useMemo(() => buildCalendarMarkers(goals), [goals]);

    const exerciseNameById = useMemo(() => {
        const map = new Map<string, string>();
        for (const g of goals) {
            if (g.exerciseId && g.exerciseName) {
                map.set(g.exerciseId, g.exerciseName);
            }
        }
        return map;
    }, [goals]);

    const setStatus = useCallback(
        (g: GoalRow, status: GoalStatus) => {
            update.mutate({
                exerciseId: g.exerciseId,
                id: g.id,
                kind: g.kind,
                status,
                targetDate: g.targetDate,
                targetValue: g.targetValue,
            });
        },
        [update],
    );

    const submit = newGoalForm.handleSubmit((values) => {
        create.mutate(values, {
            onSuccess: () =>
                newGoalForm.reset({
                    kind: values.kind,
                    targetDate: null,
                    targetValue: 0,
                }),
        });
    });

    const columns = useMemo<DataTableColumn<GoalRow>[]>(
        () => [
            {
                accessorKey: 'kind',
                cell: ({ row }) => (
                    <Badge className="capitalize">
                        {KIND_LABEL[row.original.kind]}
                    </Badge>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: 'Kind',
                id: 'kind',
            },
            {
                accessorKey: 'targetValue',
                cell: ({ row }) => (
                    <span className="font-semibold text-foreground tabular-nums">
                        {formatGoalTarget(
                            row.original.kind,
                            row.original.targetValue,
                            unitWeight,
                        )}
                    </span>
                ),
                header: 'Target',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (row) => row.exerciseId ?? EXERCISE_NONE,
                cell: ({ row }) =>
                    row.original.exerciseSlug && row.original.exerciseName ? (
                        <Link
                            className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                            href={routes.lifting.exercise(
                                row.original.exerciseSlug,
                            )}
                        >
                            {row.original.exerciseName}
                        </Link>
                    ) : (
                        <MissingValue />
                    ),
                enableSorting: false,
                filterFn: DataTableFilterFunction.Equals,
                header: 'Exercise',
                id: 'exercise',
            },
            {
                accessorFn: (row) =>
                    row.targetDate ? parseISO(row.targetDate).getTime() : -1,
                cell: ({ row }) => (
                    <TargetDateCell
                        status={row.original.status}
                        targetDate={row.original.targetDate}
                    />
                ),
                filterFn: DataTableFilterFunction.InNumberRange,
                header: 'Target date',
                id: 'targetDate',
            },
            {
                accessorKey: 'status',
                cell: ({ row }) => (
                    <Badge>{STATUS_LABEL[row.original.status]}</Badge>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: 'Status',
                id: 'status',
            },
            {
                accessorFn: (row) => new Date(row.createdAt).getTime(),
                cell: ({ row }) => (
                    <span className="text-xs text-muted-foreground tabular-nums">
                        <DisplayDate value={row.original.createdAt} />
                    </span>
                ),
                header: 'Created',
                id: 'created',
            },
            {
                accessorFn: (row) =>
                    row.achievedAt ? new Date(row.achievedAt).getTime() : 0,
                cell: ({ row }) =>
                    row.original.achievedAt ? (
                        <span className="text-xs text-muted-foreground tabular-nums">
                            <DisplayDate value={row.original.achievedAt} />
                        </span>
                    ) : (
                        <MissingValue />
                    ),
                header: 'Achieved',
                id: 'achieved',
            },
            rowActionsColumn<GoalRow>({
                actionsOf: (goal) => [
                    ...goalStatusActions(goal, {
                        onAchieve: () => markAchieved.mutate({ id: goal.id }),
                        onStatus: (status) => setStatus(goal, status),
                    }),
                    deleteRowAction({
                        description: 'This goal will be removed permanently.',
                        onDelete: () => remove.mutate({ id: goal.id }),
                        title: 'Delete goal?',
                    }),
                ],
                isPendingOf: () =>
                    markAchieved.isPending ||
                    update.isPending ||
                    remove.isPending,
                labelOf: (goal) =>
                    `${KIND_LABEL[goal.kind]} ${formatGoalTarget(goal.kind, goal.targetValue, unitWeight)}`,
            }),
        ],
        [markAchieved, update, remove, setStatus, unitWeight],
    );

    const areGoalsUnavailable =
        goalsQuery.isError && goalsQuery.data === undefined;
    const achievementRate =
        stats.total > 0 ? Math.round((stats.achieved / stats.total) * 100) : 0;

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun="your unit settings" query={settings} />
            <LoadNotice noun="goals" query={goalsQuery} />
            {!areGoalsUnavailable && (
                <StatStrip
                    isLoading={goalsQuery.isLoading}
                    items={[
                        {
                            id: 'active',
                            label: 'Active',
                            value: stats.active,
                        },
                        {
                            caption:
                                stats.total > 0
                                    ? `${achievementRate}% achievement rate`
                                    : undefined,
                            id: 'achieved',
                            label: 'Achieved',
                            value: stats.achieved,
                        },
                        {
                            id: 'failed',
                            label: 'Failed',
                            value: stats.failed,
                        },
                        {
                            id: 'paused',
                            label: 'Paused',
                            value: stats.paused,
                        },
                    ]}
                />
            )}

            {stats.total > 0 && (
                <ToolPanel contentClassName="gap-3" title="Achievement rate">
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {stats.achieved} / {stats.total} goals ·{' '}
                        {achievementRate}%
                    </span>
                    <Progress className="h-2" value={achievementRate} />
                </ToolPanel>
            )}

            <ToolPanel title="New goal">
                <form className="flex flex-col gap-3" onSubmit={submit}>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <Controller
                            control={newGoalForm.control}
                            name="kind"
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel
                                        className="text-xs text-muted-foreground"
                                        htmlFor={`${formId}-kind`}
                                    >
                                        Kind
                                    </FieldLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        value={field.value}
                                    >
                                        <SelectTrigger
                                            aria-invalid={fieldState.invalid}
                                            id={`${formId}-kind`}
                                        >
                                            <SelectValue>
                                                {KIND_LABEL[field.value]}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {GOAL_KIND_VALUES.map((k) => (
                                                <SelectItem key={k} value={k}>
                                                    {KIND_LABEL[k]}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FieldError errors={[fieldState.error]} />
                                </Field>
                            )}
                        />
                        <Controller
                            control={newGoalForm.control}
                            name="targetValue"
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel
                                        className="text-xs text-muted-foreground"
                                        htmlFor={`${formId}-targetValue`}
                                    >
                                        Target value
                                    </FieldLabel>
                                    <Input
                                        aria-invalid={fieldState.invalid}
                                        id={`${formId}-targetValue`}
                                        inputMode="decimal"
                                        onChange={(event) => {
                                            const n = Number(
                                                event.target.value,
                                            );
                                            field.onChange(
                                                Number.isFinite(n) ? n : 0,
                                            );
                                        }}
                                        ref={field.ref}
                                        step="any"
                                        type="number"
                                        value={field.value}
                                    />
                                    <FieldError errors={[fieldState.error]} />
                                </Field>
                            )}
                        />
                        <Controller
                            control={newGoalForm.control}
                            name="targetDate"
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel
                                        className="text-xs text-muted-foreground"
                                        htmlFor={`${formId}-targetDate`}
                                    >
                                        Target date
                                    </FieldLabel>
                                    <DatePicker
                                        className="w-full"
                                        id={`${formId}-targetDate`}
                                        minDate={startOfDay(new Date())}
                                        onChange={(d) =>
                                            field.onChange(
                                                d ? localIsoDate(d) : null,
                                            )
                                        }
                                        value={
                                            field.value
                                                ? parseISO(field.value)
                                                : undefined
                                        }
                                    />
                                    <FieldError errors={[fieldState.error]} />
                                </Field>
                            )}
                        />
                    </div>
                    <div className="flex justify-end">
                        <Button
                            className="gap-2"
                            disabled={create.isPending}
                            type="submit"
                        >
                            <Plus className="size-4" />
                            {create.isPending ? 'Saving…' : 'Create goal'}
                        </Button>
                    </div>
                </form>
            </ToolPanel>

            {!areGoalsUnavailable && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                    <ToolPanel
                        className="h-full"
                        contentClassName="flex flex-1 flex-col"
                        title="Achievement heatmap"
                    >
                        <AchievementHeatmap
                            goals={goals}
                            isLoading={!isClient || goalsQuery.isLoading}
                            weekStart={settings.data?.weekStart ?? 'mon'}
                        />
                    </ToolPanel>
                    <ToolPanel
                        contentClassName="flex flex-col items-center gap-3"
                        title="Target calendar"
                    >
                        {isClient ? (
                            <Calendar
                                components={{
                                    DayButton: GoalCalendarDayButton,
                                }}
                                labels={{
                                    labelDayButton: labelGoalCalendarDay,
                                }}
                                mode="single"
                                modifiers={calendarMarkers}
                                month={calendarMonth}
                                onMonthChange={setCalendarMonth}
                                selected={undefined}
                            />
                        ) : (
                            <Skeleton className="h-72 w-64" />
                        )}
                        <CalendarLegend />
                    </ToolPanel>
                </div>
            )}

            {!areGoalsUnavailable && (
                <ToolPanel title="All goals">
                    {!goalsQuery.isLoading && goals.length === 0 ? (
                        <EmptyState
                            description="Set a target in New goal above so you have something to chase."
                            icon={Target}
                            title="No goals yet"
                        />
                    ) : (
                        <DataTable<GoalRow>
                            columns={columns}
                            data={goals}
                            emptyState={
                                <NoMatchesState icon={Target} noun="goals" />
                            }
                            headerActions={(table) => (
                                <>
                                    <DataTableFacetSelect
                                        column={table.getColumn('kind')}
                                        format={(k) =>
                                            KIND_LABEL[k as GoalKind]
                                        }
                                        label="Kind"
                                        placeholder="All kinds"
                                    />
                                    <DataTableFacetSelect
                                        column={table.getColumn('exercise')}
                                        format={(id) =>
                                            id === EXERCISE_NONE
                                                ? 'Unassigned'
                                                : (exerciseNameById.get(id) ??
                                                  id)
                                        }
                                        label="Exercise"
                                        placeholder="All exercises"
                                    />
                                    <DataTableFacetSelect
                                        column={table.getColumn('status')}
                                        format={goalStatusLabel}
                                        label="Status"
                                        placeholder="All statuses"
                                    />
                                    <DataTableDateRange
                                        column={table.getColumn('targetDate')}
                                        label="Target date"
                                        placeholder="Any target date"
                                    />
                                </>
                            )}
                            isLoading={goalsQuery.isLoading}
                            rowId={(r) => r.id}
                            showFilter
                        />
                    )}
                </ToolPanel>
            )}
        </div>
    );
}

function achievementDays(goals: GoalRow[], weekStart: WeekStart): HeatmapDays {
    const today = startOfDay(new Date());
    const valueByDate = new Map<string, number>();
    for (const { achievedAt } of goals) {
        if (!achievedAt) continue;
        const date = localIsoDate(achievedAt);
        valueByDate.set(date, (valueByDate.get(date) ?? 0) + 1);
    }
    return heatmapDays({
        from: subDays(today, HEATMAP_PAST_DAYS),
        to: today,
        valueByDate,
        weekStart,
    });
}

function AchievementHeatmap({
    goals,
    isLoading,
    weekStart,
}: {
    readonly goals: GoalRow[];
    readonly isLoading: boolean;
    readonly weekStart: WeekStart;
}) {
    const days = useMemo(
        () => achievementDays(goals, weekStart),
        [goals, weekStart],
    );

    if (isLoading) return <DayHeatmapSkeleton />;

    return days.hasAny ? (
        <DayHeatmap
            describe={(count) => `${count} achieved`}
            weeks={days.weeks}
            weekStart={weekStart}
        />
    ) : (
        <EmptyState
            description="Mark goals as achieved to fill this heatmap."
            icon={CalendarRange}
            title="No achievements yet"
        />
    );
}

function buildCalendarMarkers(goals: GoalRow[]): CalendarMarkers {
    const today = startOfDay(new Date());
    const markers: CalendarMarkers = {
        [GoalCalendarMarker.Achieved]: [],
        [GoalCalendarMarker.TargetOverdue]: [],
        [GoalCalendarMarker.TargetUpcoming]: [],
    };
    for (const g of goals) {
        if (g.achievedAt) {
            markers[GoalCalendarMarker.Achieved].push(
                startOfDay(new Date(g.achievedAt)),
            );
        }
        if (!g.targetDate || g.status !== GOAL_STATUS.ACTIVE) continue;
        const d = parseISO(g.targetDate);
        markers[
            isBefore(d, today)
                ? GoalCalendarMarker.TargetOverdue
                : GoalCalendarMarker.TargetUpcoming
        ].push(d);
    }
    return markers;
}

function CalendarLegend() {
    return (
        <div className="flex flex-wrap items-center justify-center gap-3 type-micro text-muted-foreground">
            {GOAL_CALENDAR_MARKERS.map(({ icon: Icon, label, marker }) => (
                <span className="inline-flex items-center gap-1.5" key={marker}>
                    <Icon aria-hidden className="size-3.5 text-ink" />
                    {label}
                </span>
            ))}
        </div>
    );
}

function computeStats(goals: GoalRow[]): Stats {
    const counts: Record<GoalStatus, number> = {
        achieved: 0,
        active: 0,
        failed: 0,
        paused: 0,
    };
    for (const g of goals) counts[g.status]++;
    return { ...counts, total: goals.length };
}

function GoalCalendarDayButton({
    children,
    modifiers,
    ...properties
}: ComponentProps<typeof CalendarDayButton>) {
    const markers = goalCalendarMarkersOn(modifiers);
    return (
        <CalendarDayButton modifiers={modifiers} {...properties}>
            {children}
            {markers.length > 0 && (
                <span className="flex items-center gap-0.5">
                    {markers.map(({ icon: Icon, marker }) => (
                        <Icon
                            aria-hidden
                            className="size-3 text-ink"
                            key={marker}
                        />
                    ))}
                </span>
            )}
        </CalendarDayButton>
    );
}

function goalCalendarMarkersOn(
    modifiers: Modifiers,
): typeof GOAL_CALENDAR_MARKERS {
    return GOAL_CALENDAR_MARKERS.filter(
        ({ marker }) => modifiers[marker] === true,
    );
}

function goalStatusActions(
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
                    label: 'Reopen',
                    onSelect: () => onStatus(GOAL_STATUS.ACTIVE),
                },
            ];
        }
        case GOAL_STATUS.ACTIVE: {
            return [
                {
                    icon: Check,
                    kind: RowActionKind.Select,
                    label: 'Mark achieved',
                    onSelect: onAchieve,
                },
                {
                    icon: Pause,
                    kind: RowActionKind.Select,
                    label: 'Pause',
                    onSelect: () => onStatus(GOAL_STATUS.PAUSED),
                },
                {
                    icon: Flag,
                    kind: RowActionKind.Select,
                    label: 'Mark failed',
                    onSelect: () => onStatus(GOAL_STATUS.FAILED),
                },
            ];
        }
        case GOAL_STATUS.PAUSED: {
            return [
                {
                    icon: Play,
                    kind: RowActionKind.Select,
                    label: 'Resume',
                    onSelect: () => onStatus(GOAL_STATUS.ACTIVE),
                },
            ];
        }
    }
}

function goalStatusLabel(value: string): string {
    const status = GOAL_STATUS_VALUES.find((candidate) => candidate === value);
    return status === undefined ? value : STATUS_LABEL[status];
}

function labelGoalCalendarDay(
    ...parameters: Parameters<typeof labelDayButton>
): string {
    const [, modifiers] = parameters;
    return [
        labelDayButton(...parameters),
        ...goalCalendarMarkersOn(modifiers).map(({ label }) => label),
    ].join(', ');
}

function TargetDateCell({
    status,
    targetDate,
}: {
    status: GoalStatus;
    targetDate: null | string;
}) {
    const isClient = useIsClient();
    if (!targetDate) return <MissingValue />;
    if (!isClient || status !== GOAL_STATUS.ACTIVE) {
        return (
            <span className="text-xs text-muted-foreground tabular-nums">
                {formatDisplayDate(targetDate)}
            </span>
        );
    }
    const date = parseISO(targetDate);
    const today = startOfDay(new Date());
    const diff = differenceInCalendarDays(date, today);
    const label =
        diff === 0
            ? 'today'
            : diff > 0
              ? `in ${diff}d`
              : `${Math.abs(diff)}d overdue`;
    return (
        <span className="flex flex-col text-xs tabular-nums">
            <span className="text-muted-foreground">
                {formatDisplayDate(targetDate)}
            </span>
            <span className="type-micro text-muted-foreground">{label}</span>
        </span>
    );
}
