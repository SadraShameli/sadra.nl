'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    differenceInCalendarDays,
    eachDayOfInterval,
    getDay,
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

import { HEAT_LEVEL_CLASS } from '~/app/[locale]/(app)/lifting/_components/shared/heatLevelClass';
import { labelColumn } from '~/app/[locale]/(app)/lifting/_components/shared/labelColumn';
import { WEEKDAY_HINTS } from '~/app/[locale]/(app)/lifting/_components/shared/weekdayHints';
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
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { Locale } from '~/lib/i18n/Locale';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext, type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/lifting/date-range';
import { WeightUnit } from '~/lib/lifting/format';
import { type CreateGoalInput, goalInputSchema } from '~/lib/lifting/schemas';
import {
    GOAL_KIND_VALUES,
    GOAL_STATUS,
    type GoalKind,
    type GoalStatus,
    type UnitWeight,
} from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type GoalRow = RouterOutputs['lifting']['goal']['list'][number];

const EXERCISE_NONE = '__none__';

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
    const written = format.decimal(value);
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

interface HeatmapCell {
    count: number;
    date: string;
    level: number;
}

interface HeatmapGrid {
    hasAny: boolean;
    weeks: (HeatmapCell | null)[][];
}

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
    const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());

    const stats = useMemo(() => computeStats(goals), [goals]);
    const heatmap = useMemo(() => buildHeatmap(goals), [goals]);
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
                ...labelColumn(format, (goal: GoalRow) =>
                    t(`labels.goalKinds.${goal.kind}`),
                ),
                cell: ({ row }) => (
                    <Badge className="capitalize">
                        {t(`labels.goalKinds.${row.original.kind}`)}
                    </Badge>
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
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {format.date(row.original.createdAt)}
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
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {format.date(row.original.achievedAt)}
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

    const achievementRate =
        stats.total > 0 ? Math.round((stats.achieved / stats.total) * 100) : 0;

    return (
        <div className="flex flex-col gap-6">
            <StatStrip
                isLoading={goalsQuery.isLoading}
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
                                : undefined,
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

            {stats.total > 0 && (
                <ToolPanel
                    contentClassName="gap-3"
                    title={t('goals.achievementRate')}
                >
                    <span className="text-xs text-muted-foreground tabular-nums">
                        {t('goals.achievementRateDetail', {
                            achieved: stats.achieved,
                            rate: achievementRate,
                            total: stats.total,
                        })}
                    </span>
                    <Progress className="h-2" value={achievementRate} />
                </ToolPanel>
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
                            {t(
                                create.isPending
                                    ? 'shared.saving'
                                    : 'goals.create',
                            )}
                        </Button>
                    </div>
                </form>
            </ToolPanel>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                <ToolPanel
                    className="h-full"
                    contentClassName="flex flex-1 flex-col"
                    title={t('goals.achievementHeatmap')}
                >
                    <AchievementHeatmap heatmap={heatmap} />
                </ToolPanel>
                <ToolPanel
                    contentClassName="flex flex-col items-center gap-3"
                    title={t('goals.targetCalendar')}
                >
                    <Calendar
                        components={{ DayButton: GoalCalendarDayButton }}
                        labels={{ labelDayButton: labelCalendarDay }}
                        mode="single"
                        modifiers={calendarMarkers}
                        month={calendarMonth}
                        onMonthChange={setCalendarMonth}
                        selected={undefined}
                    />
                    <CalendarLegend />
                </ToolPanel>
            </div>

            <ToolPanel title={t('goals.allGoals')}>
                {!goalsQuery.isLoading && goals.length === 0 ? (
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
                                            : (exerciseNameById.get(id) ?? id)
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
                                />
                            </>
                        )}
                        isLoading={goalsQuery.isLoading}
                        rowId={(r) => r.id}
                        showFilter
                    />
                )}
            </ToolPanel>
        </div>
    );
}

function AchievementHeatmap({ heatmap }: { heatmap: HeatmapGrid }) {
    const { format, t } = useText('lifting');
    return heatmap.hasAny ? (
        <TooltipProvider delayDuration={100}>
            <div className="flex h-full flex-col gap-2">
                <div className="flex items-stretch gap-2">
                    <div className="flex flex-col justify-between py-0.5 type-micro text-muted-foreground">
                        {WEEKDAY_HINTS.map((day) => (
                            <span key={day}>{format.weekday(day)}</span>
                        ))}
                    </div>
                    <div className="flex flex-1 gap-1">
                        {heatmap.weeks.map((week, wi) => (
                            <div
                                className="flex flex-1 flex-col gap-1"
                                key={wi}
                            >
                                {week.map((cell, di) =>
                                    cell ? (
                                        <Tooltip key={cell.date}>
                                            <TooltipTrigger asChild>
                                                <div
                                                    className={cn(
                                                        'aspect-square rounded-sm',
                                                        HEAT_LEVEL_CLASS[
                                                            cell.level
                                                        ],
                                                    )}
                                                />
                                            </TooltipTrigger>
                                            <TooltipContent
                                                className="text-xs"
                                                side="top"
                                            >
                                                {t('goals.heatmapCell', {
                                                    count: cell.count,
                                                    date: format.date(
                                                        cell.date,
                                                    ),
                                                })}
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                        <div
                                            className="aspect-square"
                                            key={`pad-${wi}-${di}`}
                                        />
                                    ),
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex items-center justify-end gap-1 type-micro text-muted-foreground">
                    <span>{t('shared.less')}</span>
                    {HEAT_LEVEL_CLASS.map((c, index) => (
                        <span
                            className={cn('size-3 rounded-sm', c)}
                            key={index}
                        />
                    ))}
                    <span>{t('shared.more')}</span>
                </div>
            </div>
        </TooltipProvider>
    ) : (
        <EmptyState
            description={t('goals.heatmapEmptyDescription')}
            icon={CalendarRange}
            title={t('goals.heatmapEmptyTitle')}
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

function buildHeatmap(goals: GoalRow[]): HeatmapGrid {
    const today = startOfDay(new Date());
    const start = subDays(today, 364);
    const days = eachDayOfInterval({ end: today, start });

    const byDate = new Map<string, number>();
    for (const g of goals) {
        if (!g.achievedAt) continue;
        const d = startOfDay(new Date(g.achievedAt));
        if (isBefore(d, start)) continue;
        const key = localIsoDate(d);
        byDate.set(key, (byDate.get(key) ?? 0) + 1);
    }

    const max = Math.max(0, ...byDate.values());
    const levelFor = (count: number): number => {
        if (count <= 0 || max <= 0) return 0;
        const pct = count / max;
        if (pct < 0.25) return 1;
        if (pct < 0.5) return 2;
        return pct < 0.75 ? 3 : 4;
    };

    const padDays = (getDay(start) + 6) % 7;
    const cells: (HeatmapCell | null)[] = [];
    for (let index = 0; index < padDays; index++) cells.push(null);
    for (const d of days) {
        const key = localIsoDate(d);
        const count = byDate.get(key) ?? 0;
        cells.push({ count, date: key, level: levelFor(count) });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    const weeks: (HeatmapCell | null)[][] = [];
    for (let index = 0; index < cells.length; index += 7) {
        weeks.push(cells.slice(index, index + 7));
    }
    return { hasAny: max > 0, weeks };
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

function TargetDateCell({
    status,
    targetDate,
}: {
    status: GoalStatus;
    targetDate: null | string;
}) {
    const { format, t } = useText('lifting');
    if (!targetDate) return <MissingValue />;
    if (status !== GOAL_STATUS.ACTIVE) {
        return (
            <span className="text-xs text-muted-foreground tabular-nums">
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
        <span className="flex flex-col text-xs tabular-nums">
            <span className="text-muted-foreground">
                {format.date(targetDate)}
            </span>
            <span className="type-micro text-muted-foreground">{label}</span>
        </span>
    );
}
