'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { endOfDay, startOfDay } from 'date-fns';
import { Calendar, ExternalLink, Play } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { toast } from 'sonner';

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
import { DurationFormat } from '~/lib/lifting/format';
import {
    WORKOUT_DURATION_BUCKETS,
    WorkoutDuration,
} from '~/lib/lifting/workout-duration';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { HISTORY_LIMIT } from './initialQueries';

const FILTER_ALL = '__all__';

const STATUS_OPTIONS = [
    { label: 'All', value: FILTER_ALL },
    { label: 'Completed', value: 'completed' },
    { label: 'In progress', value: 'in-progress' },
] as const;

export function HistoryView() {
    const formatDateTime = useDisplayDateTime();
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
                toast.success('Workout deleted');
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
                accessorKey: 'name',
                cell: ({ row }) => (
                    <Link
                        className="font-medium text-foreground hover:underline"
                        href={routes.lifting.workout(row.original.id)}
                    >
                        {workoutName(row.original)}
                    </Link>
                ),
                header: 'Workout',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => new Date(r.startedAt).getTime(),
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {formatDateTime(row.original.startedAt)}
                    </span>
                ),
                header: 'Date',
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
                            {DurationFormat.seconds(dur)}
                        </span>
                    );
                },
                filterFn: DataTableFilterFunction.InNumberRange,
                header: 'Duration',
                id: 'duration',
                meta: { align: DataTableAlign.End },
            },
            {
                accessorFn: (r) => (r.endedAt ? 'completed' : 'in-progress'),
                filterFn: DataTableFilterFunction.Equals,
                header: 'Status',
                id: 'status',
            },
            rowActionsColumn<WorkoutRow>({
                actionsOf: (workout) => [
                    linkRowAction({
                        href: routes.lifting.workout(workout.id),
                        icon: ExternalLink,
                        label: 'Open',
                    }),
                    deleteRowAction({
                        description: `“${workoutName(workout)}” and all its sets will be permanently removed. This cannot be undone.`,
                        onDelete: () => remove.mutate({ id: workout.id }),
                        title: 'Delete workout?',
                    }),
                ],
                isPendingOf: (workout) =>
                    remove.isPending && remove.variables.id === workout.id,
                labelOf: workoutName,
            }),
        ],
        [formatDateTime, remove],
    );

    if (workouts.isError && workouts.data === undefined) {
        return <LoadNotice noun="workouts" query={workouts} />;
    }

    return !dateRange && !workouts.isLoading && allRows.length === 0 ? (
        <EmptyStatePanel
            action={
                <Button asChild className="gap-2">
                    <Link href={routes.lifting.log}>
                        <Play className="size-4" />
                        Start workout
                    </Link>
                </Button>
            }
            description="Workouts you log show up here."
            icon={Calendar}
            title="No workouts yet"
        />
    ) : (
        <ToolPanel contentClassName="flex flex-col gap-4" title="Workouts">
            <LoadNotice noun="workouts" query={workouts} />
            <DataTable
                columns={columns}
                data={allRows}
                emptyState={<NoMatchesState icon={Calendar} noun="workouts" />}
                hasExternalFilters={Boolean(dateRange?.from)}
                headerActions={(table) => {
                    type StatusFilter =
                        (typeof STATUS_OPTIONS)[number]['value'];
                    const statusColumn = table.getColumn('status');
                    const durationColumn = table.getColumn('duration');
                    return (
                        <div className="flex flex-wrap items-center gap-2">
                            <FilterSelect
                                label="Status"
                                onValueChange={(v) =>
                                    statusColumn?.setFilterValue(v)
                                }
                                options={STATUS_OPTIONS.filter(
                                    (o) => o.value !== FILTER_ALL,
                                )}
                                placeholder="All statuses"
                                value={
                                    statusColumn?.getFilterValue() as
                                        StatusFilter | undefined
                                }
                            />
                            <FilterSelect
                                label="Duration"
                                onValueChange={(v) =>
                                    durationColumn?.setFilterValue(
                                        WorkoutDuration.bucketForValue(v)
                                            ?.range,
                                    )
                                }
                                options={WORKOUT_DURATION_BUCKETS}
                                placeholder="Any duration"
                                value={
                                    WorkoutDuration.bucketForFilterValue(
                                        durationColumn?.getFilterValue(),
                                    )?.value
                                }
                            />
                            <FilterDateRange
                                label="Workout date"
                                maxDate={new Date()}
                                onChange={setDateRange}
                                placeholder="Any time"
                                value={dateRange}
                            />
                        </div>
                    );
                }}
                isLoading={workouts.isLoading}
                onResetFilters={() => setDateRange(undefined)}
                rowId={(r) => r.id}
                showFilter
            />
            <ListLimitNote
                count={allRows.length}
                limit={HISTORY_LIMIT}
                noun="workouts"
            />
        </ToolPanel>
    );
}
