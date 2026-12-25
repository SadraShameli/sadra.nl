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
import {
    type ComponentProps,
    useCallback,
    useId,
    useMemo,
    useState,
} from 'react';
import { labelDayButton, type Modifiers } from 'react-day-picker';
import { nl } from 'react-day-picker/locale/nl';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
    DayHeatmap,
    EmptyDayHeatmap,
    type HeatmapDays,
    heatmapDays,
    PendingDayHeatmap,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/DayHeatmap';
import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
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
import { DatePicker, DateSpan } from '~/components/ui/date-picker';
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
import { SkeletonText } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { useToday } from '~/components/useToday';
import { Locale } from '~/lib/i18n/Locale';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext, type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import { type CreateGoalInput, goalInputSchema } from '~/lib/lifting/schemas';
import {
    GOAL_KIND_VALUES,
    GOAL_STATUS,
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

const HEATMAP_PAST_DAYS = 364;
const HEATMAP_WEEKS = 53;
const PENDING_MONTH = new Date(2026, 11, 15);
const PENDING_TODAY = new Date(0);

const WEIGHT_KIND: ReadonlySet<GoalKind> = new Set([
    'bodyweight',
    'onerepmax',
    'volume',
]);

enum GoalCalendarMarker {
    Achieved = 'achieved',
    TargetOverdue = 'targetOverdue',
    TargetUpcoming = 'targetUpcoming',
}

function formatGoalTarget(
    { format, t }: TextContext<'lifting'>,
    kind: GoalKind,
    value: number,
    unitWeight: UnitWeight,
): string {
    if (WEIGHT_KIND.has(kind)) {
        return WeightUnit.format(format, value, unitWeight);
    }
    const written = format.number(value);
    if (kind === 'rep_pr') return t('goals.targetReps', { value: written });
    if (kind === 'weekly_frequency') {
        return t('goals.targetWeekly', { value: written });
    }
    return kind === 'streak'
        ? t('goals.targetWeeks', { value: written })
        : written;
}

const GOAL_CALENDAR_MARKERS: readonly {
    readonly icon: LucideIcon;
    readonly marker: GoalCalendarMarker;
}[] = [
    {
        icon: CircleCheck,
        marker: GoalCalendarMarker.Achieved,
    },
    {
        icon: CalendarClock,
        marker: GoalCalendarMarker.TargetUpcoming,
    },
    {
        icon: CalendarX,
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
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const formId = useId();
    const queryClient = useQueryClient();
    const goalsQuery = useQuery(api.lifting.goal.list.queryOptions({}));
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const today = useToday();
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
                toast.success(t('goals.created'));
                void invalidate();
            },
        }),
    );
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

    const newGoalForm = useForm<CreateGoalInput>({
        defaultValues: {
            kind: 'onerepmax',
            targetDate: null,
            targetValue: 0,
        },
        resolver: zodResolver(goalInputSchema),
    });
    const [calendarMonth, setCalendarMonth] = useState<Date>();

    const stats = useMemo(() => computeStats(goals), [goals]);
    const calendarMarkers = useMemo(
        () => today && buildCalendarMarkers(goals, today),
        [goals, today],
    );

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
                ...labelColumn(format, (goal: GoalRow) =>
                    t(`labels.goalKinds.${goal.kind}`),
                ),
                cell: ({ row }) => (
                    <Badge>{t(`labels.goalKinds.${row.original.kind}`)}</Badge>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.kind'),
                id: 'kind',
            },
            {
                accessorKey: 'targetValue',
                cell: ({ row }) => (
                    <span className="font-semibold text-foreground tabular-nums">
                        {formatGoalTarget(
                            { format, t },
                            row.original.kind,
                            row.original.targetValue,
                            unitWeight,
                        )}
                    </span>
                ),
                header: t('goals.target'),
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
                header: t('shared.exercise'),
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
                header: t('goals.targetDate'),
                id: 'targetDate',
            },
            {
                ...labelColumn(format, (goal: GoalRow) =>
                    t(`labels.goalStatuses.${goal.status}`),
                ),
                cell: ({ row }) => (
                    <Badge>
                        {t(`labels.goalStatuses.${row.original.status}`)}
                    </Badge>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.status'),
                id: 'status',
            },
            {
                accessorFn: (row) => new Date(row.createdAt).getTime(),
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        <DisplayDate value={row.original.createdAt} />
                    </span>
                ),
                header: t('goals.createdColumn'),
                id: 'created',
            },
            {
                accessorFn: (row) =>
                    row.achievedAt ? new Date(row.achievedAt).getTime() : 0,
                cell: ({ row }) =>
                    row.original.achievedAt ? (
                        <span className="text-muted-foreground tabular-nums">
                            <DisplayDate value={row.original.achievedAt} />
                        </span>
                    ) : (
                        <MissingValue />
                    ),
                header: t('labels.goalStatuses.achieved'),
                id: 'achieved',
            },
            rowActionsColumn<GoalRow>({
                actionsOf: (goal) => [
                    ...goalStatusActions(t, goal, {
                        onAchieve: () => markAchieved.mutate({ id: goal.id }),
                        onStatus: (status) => setStatus(goal, status),
                    }),
                    deleteRowAction({
                        description: t('goals.deleteDescription'),
                        onDelete: () => remove.mutate({ id: goal.id }),
                        title: t('goals.deleteTitle'),
                    }),
                ],
                isPendingOf: () =>
                    markAchieved.isPending ||
                    update.isPending ||
                    remove.isPending,
                labelOf: (goal) =>
                    `${t(`labels.goalKinds.${goal.kind}`)} ${formatGoalTarget({ format, t }, goal.kind, goal.targetValue, unitWeight)}`,
            }),
        ],
        [format, markAchieved, remove, setStatus, t, unitWeight, update],
    );

    const labelCalendarDay = useCallback<typeof labelDayButton>(
        (...parameters) => labelGoalCalendarDay({ format, t }, ...parameters),
        [format, t],
    );

    const areGoalsUnavailable =
        goalsQuery.isError && goalsQuery.data === undefined;
    const achievementRate =
        stats.total > 0 ? Math.round((stats.achieved / stats.total) * 100) : 0;

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadNotice noun={t('goals.noun')} query={goalsQuery} />
            {!areGoalsUnavailable && (
                <StatStrip
                    isLoading={goalsQuery.isPending}
                    items={[
                        {
                            id: 'active',
                            label: t('labels.goalStatuses.active'),
                            value: stats.active,
                        },
                        {
                            caption:
                                stats.total > 0
                                    ? t('goals.achievementRateCaption', {
                                          rate: achievementRate,
                                      })
                                    : '\u{A0}',
                            id: 'achieved',
                            label: t('labels.goalStatuses.achieved'),
                            value: stats.achieved,
                        },
                        {
                            id: 'failed',
                            label: t('labels.goalStatuses.failed'),
                            value: stats.failed,
                        },
                        {
                            id: 'paused',
                            label: t('labels.goalStatuses.paused'),
                            value: stats.paused,
                        },
                    ]}
                />
            )}

            <ToolPanel title={t('goals.newGoal')}>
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
                                        {t('shared.kind')}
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
                                                {t(
                                                    `labels.goalKinds.${field.value}`,
                                                )}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {GOAL_KIND_VALUES.map((k) => (
                                                <SelectItem key={k} value={k}>
                                                    {t(`labels.goalKinds.${k}`)}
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
                                        {t('goals.targetValue')}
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
                                        {t('goals.targetDate')}
                                    </FieldLabel>
                                    <DatePicker
                                        className="w-full"
                                        id={`${formId}-targetDate`}
                                        minDate={today && startOfDay(today)}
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
                            {t(
                                create.isPending
                                    ? 'shared.saving'
                                    : 'goals.create',
                            )}
                        </Button>
                    </div>
                </form>
            </ToolPanel>

            {!areGoalsUnavailable && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                    <ToolPanel
                        className="h-full"
                        contentClassName="flex flex-1 flex-col"
                        title={t('goals.achievementHeatmap')}
                    >
                        <AchievementHeatmap
                            goals={goals}
                            isLoading={goalsQuery.isPending}
                            today={today}
                            weekStart={settings.data?.weekStart ?? 'mon'}
                        />
                    </ToolPanel>
                    <ToolPanel
                        contentClassName="flex flex-col items-center gap-3"
                        title={t('goals.targetCalendar')}
                    >
                        {today === undefined ? (
                            <Calendar
                                components={{
                                    CaptionLabel: PendingCaption,
                                    DayButton: PendingCalendarDay,
                                }}
                                mode="single"
                                month={PENDING_MONTH}
                                today={PENDING_TODAY}
                            />
                        ) : (
                            <Calendar
                                components={{
                                    DayButton: GoalCalendarDayButton,
                                }}
                                labels={{ labelDayButton: labelCalendarDay }}
                                mode="single"
                                modifiers={calendarMarkers}
                                month={calendarMonth ?? today}
                                onMonthChange={setCalendarMonth}
                                selected={undefined}
                            />
                        )}
                        <CalendarLegend />
                    </ToolPanel>
                </div>
            )}

            {!areGoalsUnavailable && (
                <ToolPanel title={t('goals.allGoals')}>
                    {!goalsQuery.isPending && goals.length === 0 ? (
                        <EmptyState
                            description={t('goals.emptyDescription')}
                            icon={Target}
                            title={t('goals.emptyTitle')}
                        />
                    ) : (
                        <DataTable<GoalRow>
                            columns={columns}
                            data={goals}
                            emptyState={
                                <NoMatchesState
                                    icon={Target}
                                    noun={t('goals.noun')}
                                />
                            }
                            headerActions={(table) => (
                                <>
                                    <DataTableFacetSelect
                                        column={table.getColumn('kind')}
                                        label={t('shared.kind')}
                                        placeholder={t('shared.allKinds')}
                                    />
                                    <DataTableFacetSelect
                                        column={table.getColumn('exercise')}
                                        format={(id) =>
                                            id === EXERCISE_NONE
                                                ? t('goals.unassigned')
                                                : (exerciseNameById.get(id) ??
                                                  id)
                                        }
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
                                    />
                                </>
                            )}
                            isLoading={goalsQuery.isPending}
                            rowId={(r) => r.id}
                        />
                    )}
                </ToolPanel>
            )}

            {stats.total > 0 && (
                <ToolPanel
                    contentClassName="gap-3"
                    title={t('goals.achievementRate')}
                >
                    <span className="text-muted-foreground tabular-nums">
                        {t('goals.achievementRateDetail', {
                            achieved: stats.achieved,
                            rate: achievementRate,
                            total: stats.total,
                        })}
                    </span>
                    <Progress className="h-2" value={achievementRate} />
                </ToolPanel>
            )}
        </div>
    );
}

function achievementDays(
    goals: GoalRow[],
    now: Date,
    weekStart: WeekStart,
): HeatmapDays {
    const today = startOfDay(now);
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
    today,
    weekStart,
}: {
    readonly goals: GoalRow[];
    readonly isLoading: boolean;
    readonly today: Date | undefined;
    readonly weekStart: WeekStart;
}) {
    const { t } = useText('lifting');
    const days = useMemo(
        () => today && achievementDays(goals, today, weekStart),
        [goals, today, weekStart],
    );

    if (isLoading || days === undefined) {
        return (
            <PendingDayHeatmap
                weekCount={HEATMAP_WEEKS}
                weekStart={weekStart}
            />
        );
    }

    return days.hasAny ? (
        <DayHeatmap
            describe={({ date, value }) =>
                t('goals.heatmapCell', { count: value, date })
            }
            weeks={days.weeks}
            weekStart={weekStart}
        />
    ) : (
        <EmptyDayHeatmap weekCount={HEATMAP_WEEKS} weekStart={weekStart}>
            <EmptyState
                description={t('goals.heatmapEmptyDescription')}
                icon={CalendarRange}
                title={t('goals.heatmapEmptyTitle')}
            />
        </EmptyDayHeatmap>
    );
}

function buildCalendarMarkers(goals: GoalRow[], now: Date): CalendarMarkers {
    const today = startOfDay(now);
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
    const { t } = useText('lifting');
    return (
        <div className="flex flex-wrap items-center justify-center gap-3 type-micro text-muted-foreground">
            {GOAL_CALENDAR_MARKERS.map(({ icon: Icon, marker }) => (
                <span className="inline-flex items-center gap-1.5" key={marker}>
                    <Icon aria-hidden className="size-3.5 text-ink" />
                    {t(`goals.markers.${marker}`)}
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

function dayButtonLabel(locale: Locale): typeof labelDayButton {
    const dutchLabel = nl.labels?.labelDayButton;
    return typeof dutchLabel === 'function' && locale === Locale.Dutch
        ? dutchLabel
        : labelDayButton;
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

function labelGoalCalendarDay(
    { format, t }: TextContext<'lifting'>,
    ...parameters: Parameters<typeof labelDayButton>
): string {
    const [, modifiers] = parameters;
    return [
        dayButtonLabel(format.locale)(...parameters),
        ...goalCalendarMarkersOn(modifiers).map(({ marker }) =>
            t(`goals.markers.${marker}`),
        ),
    ].join(', ');
}

function PendingCalendarDay({
    'aria-label': _dateLabel,
    children: _date,
    ...properties
}: ComponentProps<typeof CalendarDayButton>) {
    return (
        <CalendarDayButton {...properties}>
            <SkeletonText className="w-4" />
        </CalendarDayButton>
    );
}

function PendingCaption() {
    return <SkeletonText className="w-28" />;
}

function TargetDateCell({
    status,
    targetDate,
}: {
    status: GoalStatus;
    targetDate: null | string;
}) {
    const { format, t } = useText('lifting');
    const isClient = useIsClient();
    if (!targetDate) return <MissingValue />;
    if (!isClient || status !== GOAL_STATUS.ACTIVE) {
        return (
            <span className="text-muted-foreground tabular-nums">
                {format.date(targetDate)}
            </span>
        );
    }
    const date = parseISO(targetDate);
    const today = startOfDay(new Date());
    const diff = differenceInCalendarDays(date, today);
    const label =
        diff === 0
            ? t('goals.dueToday')
            : diff > 0
              ? t('goals.dueIn', { days: diff })
              : t('goals.overdue', { days: Math.abs(diff) });
    return (
        <span className="flex flex-col tabular-nums">
            <span className="text-muted-foreground">
                {format.date(targetDate)}
            </span>
            <span className="type-micro text-muted-foreground">{label}</span>
        </span>
    );
}
