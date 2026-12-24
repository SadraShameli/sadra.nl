'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { endOfDay, startOfDay } from 'date-fns';
import { Calendar, ExternalLink, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { toast } from 'sonner';

import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
import { ListLimitNote } from '~/components/ListLimitNote';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    linkRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { EmptyStatePanel, NoMatchesState } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { useToday } from '~/components/useToday';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import { WorkoutDuration } from '~/lib/lifting/workout-duration';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { HISTORY_LIMIT } from './initialQueries';

const WORKOUT_STATUSES = ['completed', 'inProgress'] as const;

type WorkoutStatus = (typeof WORKOUT_STATUSES)[number];

export function HistoryView() {
    const formatDateTime = useDisplayDateTime();
    const { format, t } = useText('lifting');
    const today = useToday();
    type WorkoutRow = RouterOutputs['lifting']['workout']['list'][number];
    const api = useTRPC();
    const [dateRange, setDateRange] = useState<DateRange | undefined>();

    const queryFrom = dateRange?.from ? startOfDay(dateRange.from) : undefined;
    const queryTo = dateRange?.to ? endOfDay(dateRange.to) : undefined;

    const queryClient = useQueryClient();
    const workouts = useQuery(
        api.lifting.workout.list.queryOptions({
            from: queryFrom,
            limit: HISTORY_LIMIT,
            offset: 0,
            to: queryTo,
        }),
    );
    const remove = useMutation(
        api.lifting.workout.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('shared.workoutDeleted'));
                await queryClient.invalidateQueries(
                    api.lifting.workout.list.pathFilter(),
                );
            },
        }),
    );

    const allRows = useMemo(() => workouts.data ?? [], [workouts.data]);

    const columns = useMemo<DataTableColumn<WorkoutRow>[]>(
        () => [
            {
                ...labelColumn(format, (workout: WorkoutRow) =>
                    workoutName({ t }, workout),
                ),
                cell: ({ row }) => (
                    <Link
                        className="font-medium text-foreground hover:underline"
                        href={routes.lifting.workout(row.original.id)}
                    >
                        {workoutName({ t }, row.original)}
                    </Link>
                ),
                header: t('history.workout'),
                id: 'name',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => new Date(r.startedAt).getTime(),
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {formatDateTime(row.original.startedAt)}
                    </span>
                ),
                header: t('shared.date'),
                id: 'date',
            },
            {
                accessorFn: (r) => WorkoutDuration.seconds(r) ?? -1,
                cell: ({ row }) => {
                    const dur = WorkoutDuration.seconds(row.original);
                    return dur === null ? (
                        <MissingValue />
                    ) : (
                        <span className="text-muted-foreground tabular-nums">
                            {DurationFormat.seconds(format, dur)}
                        </span>
                    );
                },
                filterFn: DataTableFilterFunction.InNumberRange,
                header: t('shared.duration'),
                id: 'duration',
                meta: { align: DataTableAlign.End },
            },
            {
                ...labelColumn(format, (workout: WorkoutRow) =>
                    t(`history.statusCells.${workoutStatusOf(workout)}`),
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.status'),
                id: 'status',
            },
            rowActionsColumn<WorkoutRow>({
                actionsOf: (workout) => [
                    linkRowAction({
                        href: routes.lifting.workout(workout.id),
                        icon: ExternalLink,
                        label: t('shared.open'),
                    }),
                    deleteRowAction({
                        description: t('shared.deleteWorkoutDescription', {
                            name: workoutName({ t }, workout),
                        }),
                        onDelete: () => remove.mutate({ id: workout.id }),
                        title: t('shared.deleteWorkoutTitle'),
                    }),
                ],
                isPendingOf: (workout) =>
                    remove.isPending && remove.variables.id === workout.id,
                labelOf: (workout) => workoutName({ t }, workout),
            }),
        ],
        [format, formatDateTime, remove, t],
    );

    if (workouts.isError && workouts.data === undefined) {
        return <LoadNotice noun={t('history.noun')} query={workouts} />;
    }

    return !dateRange && !workouts.isPending && allRows.length === 0 ? (
        <EmptyStatePanel
            action={
                <Button asChild className="gap-2">
                    <Link href={routes.lifting.log}>
                        <Play className="size-4" />
                        {t('shared.startWorkout')}
                    </Link>
                </Button>
            }
            description={t('history.emptyDescription')}
            icon={Calendar}
            title={t('history.emptyTitle')}
        />
    ) : (
        <ToolPanel
            contentClassName="flex flex-col gap-4"
            title={t('shared.workouts')}
        >
            <LoadNotice noun={t('history.noun')} query={workouts} />
            <DataTable
                columns={columns}
                data={allRows}
                emptyState={
                    <NoMatchesState icon={Calendar} noun={t('history.noun')} />
                }
                hasExternalFilters={Boolean(dateRange?.from)}
                headerActions={(table) => {
                    const statusColumn = table.getColumn('status');
                    const durationColumn = table.getColumn('duration');
                    return (
                        <div className="flex flex-wrap items-center gap-2">
                            <FilterSelect
                                label={t('shared.status')}
                                onValueChange={(v) =>
                                    statusColumn?.setFilterValue(v)
                                }
                                options={WORKOUT_STATUSES.map((status) => ({
                                    label: t(`history.statuses.${status}`),
                                    value: t(`history.statusCells.${status}`),
                                }))}
                                placeholder={t('history.allStatuses')}
                                value={
                                    statusColumn?.getFilterValue() as
                                        string | undefined
                                }
                            />
                            <FilterSelect
                                label={t('shared.duration')}
                                onValueChange={(v) =>
                                    durationColumn?.setFilterValue(
                                        WorkoutDuration.bucketForValue(v)
                                            ?.range,
                                    )
                                }
                                options={WorkoutDuration.options({ t })}
                                placeholder={t('history.anyDuration')}
                                value={
                                    WorkoutDuration.bucketForFilterValue(
                                        durationColumn?.getFilterValue(),
                                    )?.value
                                }
                            />
                            <FilterDateRange
                                label={t('history.workoutDate')}
                                maxDate={today}
                                onChange={setDateRange}
                                placeholder={t('shared.anyTime')}
                                value={dateRange}
                            />
                        </div>
                    );
                }}
                isLoading={workouts.isPending}
                onResetFilters={() => setDateRange(undefined)}
                rowId={(r) => r.id}
            />
            <ListLimitNote
                count={allRows.length}
                limit={HISTORY_LIMIT}
                noun="workouts"
            />
        </ToolPanel>
    );
}

function workoutStatusOf(workout: {
    readonly endedAt: Date | null;
}): WorkoutStatus {
    return workout.endedAt ? 'completed' : 'inProgress';
}
