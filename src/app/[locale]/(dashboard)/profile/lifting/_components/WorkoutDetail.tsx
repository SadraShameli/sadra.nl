'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    BookmarkPlus,
    Calendar,
    Clock,
    Flame,
    Layers,
    Trash2,
    Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { type z } from 'zod';

import { RoutineDraft } from '~/app/[locale]/(dashboard)/profile/lifting/_components/RoutineDraft';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { PageHeader } from '~/components/PageHeader';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { Dialog, DialogTrigger } from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import { SEARCH_FIELD_CLASS } from '~/components/ui/filter-control';
import { FilterSelect } from '~/components/ui/filter-select';
import { FilterToggle } from '~/components/ui/filter-toggle';
import { Input } from '~/components/ui/input';
import { SkeletonText } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { DistanceUnit, DurationFormat, WeightUnit } from '~/lib/lifting/format';
import { routineInputSchema } from '~/lib/lifting/schemas';
import { type UnitDistance } from '~/lib/lifting/types';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type SetRow = WorkoutDetail['exercises'][number]['sets'][number];
type WorkoutDetail = RouterOutputs['lifting']['workout']['get'];
interface WorkoutDetailViewProperties {
    initial: WorkoutDetail;
}

const FILTER_ALL = '__all__';

const SetColumn = {
    Distance: 'distanceM',
    Duration: 'durationS',
    Reps: 'reps',
    Rir: 'rir',
    Rpe: 'rpe',
    Tempo: 'tempo',
    Weight: 'weightKg',
} as const;

type SetColumn = (typeof SetColumn)[keyof typeof SetColumn];

const OPTIONAL_SET_COLUMNS: readonly SetColumn[] = Object.values(SetColumn);

const SET_COLUMN_VALUE: Readonly<
    Record<SetColumn, (set: SetRow) => null | number | string>
> = {
    [SetColumn.Distance]: (set) => set.distanceM,
    [SetColumn.Duration]: (set) => set.durationS,
    [SetColumn.Reps]: (set) => set.reps,
    [SetColumn.Rir]: (set) => set.rir,
    [SetColumn.Rpe]: (set) => set.rpe,
    [SetColumn.Tempo]: (set) => set.tempo,
    [SetColumn.Weight]: (set) => set.weightKg,
};

const routineNameSchema = routineInputSchema.pick({ name: true });

export function WorkoutDetailView({ initial }: WorkoutDetailViewProperties) {
    const formatDateTime = useDisplayDateTime();
    const { format, t } = useText('lifting');
    const isPending = useIsPagePending();
    type WorkoutExercise = WorkoutDetail['exercises'][number];
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const workout = useQuery(
        api.lifting.workout.get.queryOptions(
            { id: initial.id },
            { initialData: isPending ? undefined : initial },
        ),
    );
    const remove = useMutation(
        api.lifting.workout.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('shared.workoutDeleted'));
                await queryClient.invalidateQueries(
                    api.lifting.workout.list.pathFilter(),
                );
                router.push(routes.lifting.history);
            },
        }),
    );
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const unitDistance = settings.data?.unitDistance ?? 'm';

    const w = workout.data ?? initial;
    const exercises = w.exercises;

    const [exerciseFilter, setExerciseFilter] = useState<string>(FILTER_ALL);
    const [search, setSearch] = useState('');
    const [prOnly, setPrOnly] = useState(false);

    const filteredExercises = useMemo<WorkoutExercise[]>(() => {
        const q = search.trim().toLowerCase();
        return exercises
            .filter((wex) => {
                return (
                    (exerciseFilter === FILTER_ALL ||
                        wex.id === exerciseFilter) &&
                    (!q || wex.exercise.name.toLowerCase().includes(q))
                );
            })
            .map((wex) =>
                prOnly ? { ...wex, sets: wex.sets.filter((s) => s.isPr) } : wex,
            )
            .filter((wex) => !prOnly || wex.sets.length > 0);
    }, [exercises, exerciseFilter, search, prOnly]);

    const stats = useMemo(() => {
        let totalSets = 0;
        let prs = 0;
        let volumeKg = 0;
        for (const wex of exercises) {
            for (const s of wex.sets) {
                totalSets += 1;
                if (s.isPr) prs += 1;
                if (s.weightKg !== null && s.reps !== null) {
                    volumeKg += s.weightKg * s.reps;
                }
            }
        }
        return {
            exerciseCount: exercises.length,
            prs,
            totalSets,
            volumeKg,
        };
    }, [exercises]);

    const hasFilters = exerciseFilter !== FILTER_ALL || search !== '' || prOnly;
    const reset = () => {
        setExerciseFilter(FILTER_ALL);
        setSearch('');
        setPrOnly(false);
    };

    const workoutSetColumns = useMemo<DataTableColumn<SetRow>[]>(
        () => [
            {
                accessorKey: 'order',
                cell: ({ row }) => (
                    <span className="text-muted-foreground">
                        {t('shared.setNumber', { order: row.original.order })}
                    </span>
                ),
                header: t('workout.set'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: SetColumn.Weight,
                cell: ({ row }) =>
                    row.original.weightKg === null ? (
                        <MissingValue />
                    ) : (
                        <span className="font-semibold tabular-nums">
                            {WeightUnit.format(
                                format,
                                row.original.weightKg,
                                unitWeight,
                            )}
                        </span>
                    ),
                header: t('shared.weight'),
            },
            {
                accessorKey: SetColumn.Reps,
                cell: ({ row }) =>
                    row.original.reps === null ? (
                        <MissingValue />
                    ) : (
                        <span className="font-semibold tabular-nums">
                            × {row.original.reps}
                        </span>
                    ),
                header: t('shared.reps'),
            },
            {
                accessorKey: SetColumn.Rpe,
                cell: ({ row }) => <SetDetailCell value={row.original.rpe} />,
                header: 'RPE',
            },
            {
                accessorKey: SetColumn.Rir,
                cell: ({ row }) => <SetDetailCell value={row.original.rir} />,
                header: 'RIR',
            },
            {
                accessorKey: SetColumn.Tempo,
                cell: ({ row }) => <SetDetailCell value={row.original.tempo} />,
                enableSorting: false,
                header: t('workout.tempo'),
            },
            {
                accessorKey: SetColumn.Distance,
                cell: ({ row }) => (
                    <SetDetailCell
                        value={
                            row.original.distanceM === null
                                ? null
                                : distanceText(
                                      format,
                                      row.original.distanceM,
                                      unitDistance,
                                  )
                        }
                    />
                ),
                header: t('workout.distance'),
            },
            {
                accessorKey: SetColumn.Duration,
                cell: ({ row }) => (
                    <SetDetailCell
                        value={
                            row.original.durationS === null
                                ? null
                                : DurationFormat.seconds(
                                      format,
                                      row.original.durationS,
                                  )
                        }
                    />
                ),
                header: t('shared.duration'),
            },
            {
                cell: ({ row }) =>
                    row.original.isPr ? (
                        <Badge className="gap-1">
                            <Trophy className="size-3" /> {t('workout.pr')}
                        </Badge>
                    ) : null,
                enableSorting: false,
                header: '',
                id: 'pr',
            },
        ],
        [format, t, unitWeight, unitDistance],
    );
    const durationSeconds = w.endedAt
        ? Math.round(
              (new Date(w.endedAt).getTime() -
                  new Date(w.startedAt).getTime()) /
                  1000,
          )
        : null;

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadNotice noun={t('nouns.workout')} query={workout} />
            <div className="flex flex-col gap-3">
                <PageHeader
                    actions={
                        <>
                            <SaveAsRoutineButton workout={w} />
                            <ConfirmDialog
                                confirmLabel={t('shared.delete')}
                                description={t(
                                    'shared.deleteWorkoutDescription',
                                    {
                                        name: workoutName({ t }, w),
                                    },
                                )}
                                isPending={remove.isPending}
                                onConfirm={() => remove.mutate({ id: w.id })}
                                title={t('shared.deleteWorkoutTitle')}
                            >
                                <Button
                                    aria-label={t('workout.deleteWorkout')}
                                    className="shrink-0 gap-2"
                                    type="button"
                                    variant="outline"
                                >
                                    <Trash2 className="size-4" />
                                    <span className="hidden sm:inline">
                                        {t('shared.delete')}
                                    </span>
                                </Button>
                            </ConfirmDialog>
                        </>
                    }
                    backLink={{
                        href: routes.lifting.history,
                        label: t('pages.history.title'),
                    }}
                    className="mb-0"
                    lead={w.notes ?? undefined}
                    title={
                        isPending ? (
                            <SkeletonText className="w-20 md:w-48" />
                        ) : (
                            workoutName({ t }, w)
                        )
                    }
                />
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="size-3" />
                        {isPending ? (
                            <span>
                                <SkeletonText className="w-32" />
                            </span>
                        ) : (
                            formatDateTime(w.startedAt)
                        )}
                    </span>
                    {durationSeconds !== null && (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                            <Flame className="size-3" />
                            {isPending ? (
                                <span>
                                    <SkeletonText className="w-12" />
                                </span>
                            ) : (
                                DurationFormat.seconds(format, durationSeconds)
                            )}
                        </span>
                    )}
                    {w.bodyweightKg && (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="size-3" />
                            {t('workout.bodyweight', {
                                weight: WeightUnit.format(
                                    format,
                                    w.bodyweightKg,
                                    unitWeight,
                                ),
                            })}
                        </span>
                    )}
                </div>
            </div>

            <StatStrip
                items={[
                    {
                        id: 'exercises',
                        label: t('shared.exercises'),
                        value: stats.exerciseCount.toString(),
                    },
                    {
                        id: 'sets',
                        label: t('workout.sets'),
                        value: stats.totalSets.toString(),
                    },
                    {
                        id: 'volume',
                        label: t('workout.volume'),
                        value:
                            stats.volumeKg > 0 ? (
                                WeightUnit.format(
                                    format,
                                    stats.volumeKg,
                                    unitWeight,
                                )
                            ) : (
                                <MissingValue
                                    reason={t('workout.volumeMissing')}
                                />
                            ),
                    },
                    {
                        id: 'prs',
                        label: t('shared.prs'),
                        value: stats.prs.toString(),
                    },
                ]}
            />

            <ToolPanel
                contentClassName="flex flex-col gap-4"
                title={t('shared.exercises')}
            >
                <div className="flex flex-wrap items-center gap-2">
                    <FilterSelect
                        label={t('shared.exercise')}
                        onValueChange={(v) =>
                            setExerciseFilter(v ?? FILTER_ALL)
                        }
                        options={exercises.map((wex) => ({
                            label: wex.exercise.name,
                            value: wex.id,
                        }))}
                        placeholder={t('shared.allExercises')}
                        value={
                            exerciseFilter === FILTER_ALL
                                ? undefined
                                : exerciseFilter
                        }
                    />
                    <FilterToggle
                        isPressed={prOnly}
                        label={t('workout.prsOnly')}
                        onPressedChange={setPrOnly}
                    />
                    <Input
                        aria-label={t('workout.searchExercise')}
                        className={SEARCH_FIELD_CLASS}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t('workout.searchExercisePlaceholder')}
                        value={search}
                    />
                    <ClearFiltersButton active={hasFilters} onReset={reset} />
                </div>

                {filteredExercises.length === 0 ? (
                    <EmptyState
                        description={t(
                            hasFilters
                                ? 'workout.exercisesEmptyFiltered'
                                : 'workout.exercisesEmptyUnfiltered',
                        )}
                        icon={Layers}
                        title={t('workout.exercisesEmptyTitle')}
                    />
                ) : (
                    <ul className="flex flex-col gap-4">
                        {filteredExercises.map((wex) => (
                            <li key={wex.id}>
                                <ToolPanel
                                    className="gap-2 py-4"
                                    title={
                                        isPending ? (
                                            <SkeletonText className="w-40" />
                                        ) : (
                                            wex.exercise.name
                                        )
                                    }
                                >
                                    <DataTable
                                        columns={workoutSetColumns}
                                        data={wex.sets}
                                        emptyState={
                                            <EmptyState
                                                description={t(
                                                    'workout.setsEmptyDescription',
                                                )}
                                                icon={Layers}
                                                title={t(
                                                    'workout.setsEmptyTitle',
                                                )}
                                            />
                                        }
                                        initialColumnVisibility={emptySetColumns(
                                            wex.sets,
                                        )}
                                        initialSorting={[
                                            { desc: false, id: 'order' },
                                        ]}
                                        kind={DataTableKind.Comparison}
                                        rowId={(s) => s.id}
                                    />
                                </ToolPanel>
                            </li>
                        ))}
                    </ul>
                )}
            </ToolPanel>
        </div>
    );
}

function distanceText(
    format: LocaleFormat,
    distanceM: number,
    unit: UnitDistance,
): string {
    const fractionDigits = unit === 'm' ? 0 : 2;
    const distance = DistanceUnit.toDisplay(distanceM, unit);
    return `${format.decimal(distance, fractionDigits, fractionDigits)} ${unit}`;
}

function emptySetColumns(sets: readonly SetRow[]): Record<string, boolean> {
    return Object.fromEntries(
        OPTIONAL_SET_COLUMNS.filter((column) =>
            sets.every((set) => SET_COLUMN_VALUE[column](set) === null),
        ).map((column) => [column, false]),
    );
}

function SaveAsRoutineButton({ workout }: { workout: WorkoutDetail }) {
    const { t } = useText('lifting');
    const isPending = useIsPagePending();
    type RoutineNameValues = z.infer<typeof routineNameSchema>;
    const api = useTRPC();
    const [isOpen, setIsOpen] = useState(false);
    const queryClient = useQueryClient();
    const blocks = useMemo(
        () => RoutineDraft.blocksOf(workout.exercises),
        [workout.exercises],
    );
    const form = useForm<RoutineNameValues>({
        defaultValues: { name: workoutName({ t }, workout) },
        resolver: zodResolver(routineNameSchema),
    });
    const create = useMutation(
        api.lifting.routine.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('workout.routineSaved'));
                setIsOpen(false);
                await queryClient.invalidateQueries(
                    api.lifting.routine.list.pathFilter(),
                );
            },
        }),
    );

    return (
        <Dialog
            onOpenChange={(open) => {
                if (open) form.reset({ name: workoutName({ t }, workout) });
                setIsOpen(open);
            }}
            open={isOpen}
        >
            <DialogTrigger asChild>
                <Button
                    className="shrink-0 gap-2"
                    disabled={!isPending && blocks.length === 0}
                    type="button"
                    variant="outline"
                >
                    <BookmarkPlus className="size-4" />
                    {t('workout.saveAsRoutine')}
                </Button>
            </DialogTrigger>
            <FormDialog
                description={t('workout.routineDescription')}
                form={form}
                onCancel={() => setIsOpen(false)}
                onSubmit={(values) =>
                    create.mutate({ blocks, name: values.name })
                }
                pending={create.isPending}
                submitLabel={t('workout.saveRoutine')}
                title={t('workout.saveAsRoutine')}
            >
                <FormTextField
                    control={form.control}
                    label={t('workout.routineName')}
                    name="name"
                />
            </FormDialog>
        </Dialog>
    );
}

function SetDetailCell({ value }: { value: null | number | string }) {
    const { format } = useText('lifting');
    return value === null ? (
        <MissingValue />
    ) : (
        <span className="text-muted-foreground tabular-nums">
            {typeof value === 'number' ? format.decimal(value) : value}
        </span>
    );
}
