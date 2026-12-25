'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { endOfDay, startOfDay } from 'date-fns';
import { useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { toast } from 'sonner';

import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { ListLimitNote } from '~/components/ListLimitNote';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { Card, CardContent } from '~/components/ui/card';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { EmptyStatePanel, NoMatchesState } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { useToday } from '~/components/useToday';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat, WeightUnit } from '~/lib/lifting/format';
import { calendarWeekStart } from '~/lib/lifting/localWeek';
import { WorkoutDuration } from '~/lib/lifting/workout-duration';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { HISTORY_LIMIT } from './initialQueries';
import { StartWorkoutButton } from './StartWorkoutButton';
import { WorkoutEditDialog } from './WorkoutEditDialog';

const COLUMN_WIDTHS_CLASS =
    'md:min-w-200 md:table-fixed md:[&_th:nth-child(1)]:w-[23%] md:[&_th:nth-child(2)]:w-[19%] md:[&_th:nth-child(3)]:w-[14%] md:[&_th:nth-child(4)]:w-[9%] md:[&_th:nth-child(5)]:w-[17%] md:[&_th:nth-child(6)]:w-[11%] md:[&_th:nth-child(7)]:w-[7%]';

export function HistoryView() {
    type WorkoutRow = RouterOutputs['lifting']['workout']['list'][number];
    const formatDateTime = useDisplayDateTime();
    const { format, t } = useText('lifting');
    const today = useToday();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [editing, setEditing] = useState<null | WorkoutRow>(null);
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const workouts = useQuery(
        api.lifting.workout.list.queryOptions({
            from: dateRange?.from && startOfDay(dateRange.from),
            limit: HISTORY_LIMIT,
            offset: 0,
            to: dateRange?.to && endOfDay(dateRange.to),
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
    const rows = useMemo(() => workouts.data ?? [], [workouts.data]);

    const columns = useMemo<DataTableColumn<WorkoutRow>[]>(
        () => [
            {
                ...labelColumn(format, (workout: WorkoutRow) =>
                    workoutName({ t }, workout),
                ),
                cell: ({ row }) => (
                    <Link
                        className="font-medium hover:underline"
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
                accessorFn: ({ startedAt }) => new Date(startedAt).getTime(),
                cell: ({ row }) => formatDateTime(row.original.startedAt),
                header: t('shared.date'),
                id: 'date',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Date,
                },
            },
            {
                accessorFn: (workout) =>
                    WorkoutDuration.seconds(workout) ?? undefined,
                cell: ({ row }) => {
                    const seconds = WorkoutDuration.seconds(row.original);
                    return seconds === null ? (
                        <StatusBadge tone={StatusBadgeTone.Attention}>
                            {t('history.inProgress')}
                        </StatusBadge>
                    ) : (
                        DurationFormat.seconds(format, seconds)
                    );
                },
                filterFn: DataTableFilterFunction.InNumberRange,
                header: t('shared.duration'),
                id: 'duration',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ setCount }) => setCount,
                cell: ({ row }) => format.count(row.original.setCount),
                header: t('workout.sets'),
                id: 'sets',
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorFn: ({ volumeKg }) => volumeKg || undefined,
                cell: ({ row }) =>
                    row.original.volumeKg > 0 ? (
                        WeightUnit.format(
                            format,
                            row.original.volumeKg,
                            unitWeight,
                        )
                    ) : (
                        <MissingValue />
                    ),
                header: t('shared.volume'),
                id: 'volume',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ recordCount }) => recordCount,
                cell: ({ row }) => format.count(row.original.recordCount),
                header: t('shared.prs'),
                id: 'records',
                meta: { kind: DataTableColumnKind.Number },
            },
            rowActionsColumn<WorkoutRow>({
                actionsOf: (workout) => [
                    editRowAction(() => setEditing(workout)),
                    deleteRowAction({
                        description: t('shared.deleteWorkoutDescription'),
                        onDelete: () => remove.mutate({ id: workout.id }),
                        title: t('shared.deleteWorkoutTitle', {
                            date: format.date(workout.startedAt),
                            name: workoutName({ t }, workout),
                        }),
                    }),
                ],
                isPendingOf: ({ id }) =>
                    remove.isPending && remove.variables.id === id,
                labelOf: (workout) => workoutName({ t }, workout),
            }),
        ],
        [format, formatDateTime, remove, t, unitWeight],
    );

    if (workouts.isError && workouts.data === undefined) {
        return <LoadNotice noun={t('history.noun')} query={workouts} />;
    }
    if (dateRange === undefined && workouts.data?.length === 0) {
        return (
            <EmptyStatePanel
                action={<StartWorkoutButton />}
                description={t('history.emptyDescription')}
                icon={THING_ICON[Thing.Workout]}
                title={t('history.emptyTitle')}
            />
        );
    }
    return (
        <Card>
            <CardContent className="flex flex-col gap-4">
                <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
                <LoadNotice noun={t('history.noun')} query={workouts} />
                <DataTable
                    aria-label={t('shared.workouts')}
                    columns={columns}
                    data={rows}
                    emptyState={
                        <NoMatchesState
                            icon={THING_ICON[Thing.Workout]}
                            noun={t('history.noun')}
                        />
                    }
                    filterPlaceholder={t('history.search')}
                    hasExternalFilters={dateRange?.from !== undefined}
                    headerActions={(table) => {
                        const duration = table.getColumn('duration');
                        return (
                            <>
                                <FilterSelect
                                    label={t('shared.duration')}
                                    onValueChange={(value) =>
                                        duration?.setFilterValue(
                                            WorkoutDuration.bucketForValue(
                                                value,
                                            )?.range,
                                        )
                                    }
                                    options={WorkoutDuration.options({ t })}
                                    placeholder={t('history.anyDuration')}
                                    value={
                                        WorkoutDuration.bucketForFilterValue(
                                            duration?.getFilterValue(),
                                        )?.value
                                    }
                                />
                                <FilterDateRange
                                    label={t('shared.anyTime')}
                                    maxDate={today}
                                    onChange={setDateRange}
                                    placeholder={t('shared.anyTime')}
                                    value={dateRange}
                                    weekStartsOn={calendarWeekStart(
                                        settings.data?.weekStart,
                                    )}
                                />
                            </>
                        );
                    }}
                    initialSorting={[{ desc: true, id: 'date' }]}
                    isLoading={workouts.isPending || settings.isPending}
                    onResetFilters={() => setDateRange(undefined)}
                    rowId={({ id }) => id}
                    tableClassName={COLUMN_WIDTHS_CLASS}
                />
                <ListLimitNote
                    count={rows.length}
                    limit={HISTORY_LIMIT}
                    noun="workouts"
                />
            </CardContent>
            {editing !== null && (
                <WorkoutEditDialog
                    onClose={() => setEditing(null)}
                    unitWeight={unitWeight}
                    workout={editing}
                />
            )}
        </Card>
    );
}
