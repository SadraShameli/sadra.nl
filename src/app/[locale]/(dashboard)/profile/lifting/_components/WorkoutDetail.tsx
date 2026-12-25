'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookmarkPlus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { type z } from 'zod';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { RoutineDraft } from '~/app/[locale]/(dashboard)/profile/lifting/_components/RoutineDraft';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { PageHeader } from '~/components/PageHeader';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { Dialog, DialogTrigger } from '~/components/ui/dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat, WeightUnit } from '~/lib/lifting/format';
import { routineInputSchema } from '~/lib/lifting/schemas';
import { type UnitWeight } from '~/lib/lifting/types';
import { WorkoutDuration } from '~/lib/lifting/workout-duration';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { setResultText, setTypeText, type SetUnits } from './setText';
import { UnbrokenFacts } from './shared/UnbrokenFacts';

type LoggedSet = WorkoutExercise['sets'][number];
type WorkoutDetail = RouterOutputs['lifting']['workout']['get'];
type WorkoutExercise = WorkoutDetail['exercises'][number];

interface WorkoutLine {
    readonly exercise: null | WorkoutExercise['exercise'];
    readonly id: string;
    readonly isEmpty: boolean;
    readonly set: LoggedSet | null;
}

const PENDING_SETS = 5;

const routineNameSchema = routineInputSchema.pick({ name: true });

export function WorkoutDetailView({
    initial,
}: {
    readonly initial: WorkoutDetail;
}) {
    const { format, t } = useText('lifting');
    const isPending = useIsPagePending();
    const api = useTRPC();
    const workoutQuery = useQuery(
        api.lifting.workout.get.queryOptions({ id: initial.id }),
    );
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const workout = workoutQuery.data ?? initial;
    const name = workoutName({ t }, workout);
    const totals = useMemo(
        () => totalsOf(workout.exercises),
        [workout.exercises],
    );

    return (
        <>
            {!isPending && <PageCrumb name={name} />}
            <PageHeader
                actions={<WorkoutActions workout={workout} />}
                backLink={{
                    href: routes.lifting.history,
                    label: t('pages.history.title'),
                }}
                lead={
                    isPending ? (
                        <SkeletonText className="w-64" />
                    ) : (
                        <WorkoutFacts
                            unitWeight={unitWeight}
                            workout={workout}
                        />
                    )
                }
                title={
                    isPending ? (
                        <SkeletonText className="w-40" />
                    ) : (
                        <span className="inline-flex flex-wrap items-center gap-x-3">
                            {name}
                            {workout.endedAt === null && (
                                <StatusBadge tone={StatusBadgeTone.Attention}>
                                    {t('history.inProgress')}
                                </StatusBadge>
                            )}
                        </span>
                    )
                }
            />
            <div className="flex flex-col gap-6">
                <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
                <LoadNotice
                    noun={t('nouns.workout')}
                    query={{ ...workoutQuery, data: workout }}
                />
                <StatStrip
                    isLoading={settings.isPending}
                    items={[
                        {
                            id: 'exercises',
                            label: t('shared.exercises'),
                            value: format.count(workout.exercises.length),
                        },
                        {
                            id: 'sets',
                            label: t('workout.sets'),
                            value: format.count(totals.sets),
                        },
                        {
                            id: 'volume',
                            label: t('shared.volume'),
                            value:
                                totals.volumeKg > 0 ? (
                                    WeightUnit.format(
                                        format,
                                        totals.volumeKg,
                                        unitWeight,
                                    )
                                ) : (
                                    <MissingValue
                                        reason={t('workout.volumeMissing')}
                                    />
                                ),
                        },
                        {
                            id: 'records',
                            label: t('shared.prs'),
                            value: format.count(totals.records),
                        },
                    ]}
                />
                {workout.exercises.length === 0 ? (
                    <EmptyStatePanel
                        description={t('workout.exercisesEmptyDescription')}
                        icon={THING_ICON[Thing.Exercise]}
                        title={t('workout.exercisesEmptyTitle')}
                    />
                ) : (
                    <ToolPanel title={t('shared.exercises')}>
                        <WorkoutSets
                            exercises={workout.exercises}
                            isLoading={settings.isPending}
                            unitDistance={settings.data?.unitDistance ?? 'm'}
                            unitWeight={unitWeight}
                        />
                    </ToolPanel>
                )}
                {workout.notes && (
                    <ToolPanel title={t('history.edit.notes')}>
                        <p className="m-0 max-w-prose text-sm whitespace-pre-line">
                            {workout.notes}
                        </p>
                    </ToolPanel>
                )}
            </div>
        </>
    );
}

function SaveAsRoutineButton({ workout }: { readonly workout: WorkoutDetail }) {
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
                    disabled={!isPending && blocks.length === 0}
                    type="button"
                    variant="outline"
                >
                    <BookmarkPlus />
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

function totalsOf(exercises: readonly WorkoutExercise[]) {
    const sets = exercises
        .flatMap((exercise) => exercise.sets)
        .filter(({ completedAt }) => completedAt !== null);
    return {
        records: sets.filter(({ isPr }) => isPr).length,
        sets: sets.length,
        volumeKg: sets.reduce(
            (sum, { reps, weightKg }) => sum + (reps ?? 0) * (weightKg ?? 0),
            0,
        ),
    };
}

function WorkoutActions({ workout }: { readonly workout: WorkoutDetail }) {
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.lifting.workout.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('shared.workoutDeleted'));
                await queryClient.invalidateQueries({
                    ...api.lifting.pathFilter(),
                    refetchType: 'none',
                });
                router.push(routes.lifting.history);
            },
        }),
    );
    return (
        <>
            <SaveAsRoutineButton workout={workout} />
            <ConfirmDialog
                confirmLabel={t('shared.delete')}
                description={t('shared.deleteWorkoutDescription')}
                isPending={remove.isPending}
                onConfirm={() => remove.mutate({ id: workout.id })}
                title={t('shared.deleteWorkoutTitle', {
                    date: format.date(workout.startedAt),
                    name: workoutName({ t }, workout),
                })}
            >
                <Button type="button" variant="destructive">
                    <Trash2 />
                    {t('shared.delete')}
                </Button>
            </ConfirmDialog>
        </>
    );
}

function WorkoutFacts({
    unitWeight,
    workout,
}: {
    readonly unitWeight: UnitWeight;
    readonly workout: WorkoutDetail;
}) {
    const { format, t } = useText('lifting');
    const formatDateTime = useDisplayDateTime();
    const seconds = WorkoutDuration.seconds(workout);
    const facts = [
        formatDateTime(workout.startedAt),
        seconds === null ? null : DurationFormat.seconds(format, seconds),
        workout.bodyweightKg === null
            ? null
            : t('workout.bodyweight', {
                  weight: WeightUnit.format(
                      format,
                      workout.bodyweightKg,
                      unitWeight,
                  ),
              }),
    ];
    return <UnbrokenFacts facts={facts} />;
}

function workoutLines(
    exercises: readonly WorkoutExercise[],
): readonly WorkoutLine[] {
    return exercises.flatMap(({ exercise, id, sets }) => [
        { exercise, id, isEmpty: sets.length === 0, set: null },
        ...sets.map((set) => ({
            exercise: null,
            id: set.id,
            isEmpty: false,
            set,
        })),
    ]);
}

function WorkoutSets({
    exercises,
    isLoading,
    unitDistance,
    unitWeight,
}: SetUnits & {
    readonly exercises: readonly WorkoutExercise[];
    readonly isLoading: boolean;
}) {
    const { format, t } = useText('lifting');
    const lines = useMemo(() => workoutLines(exercises), [exercises]);
    const columns = useMemo<DataTableColumn<WorkoutLine>[]>(() => {
        const text = { format, t };
        const hasAny = (key: 'rir' | 'tempo') =>
            exercises.some(({ sets }) => sets.some((set) => set[key] !== null));
        return [
            {
                accessorFn: ({ set }) => set?.order,
                cell: ({ row: { original: line } }) =>
                    line.set && (
                        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="min-w-4 tabular-nums">
                                {line.set.order}
                            </span>
                            <span className="text-muted-foreground empty:hidden">
                                {setTypeText(text, line.set.type)}
                            </span>
                            {line.set.completedAt === null && (
                                <span className="text-muted-foreground">
                                    {t('workout.notDone')}
                                </span>
                            )}
                            {line.set.isPr && <Badge>{t('workout.pr')}</Badge>}
                        </span>
                    ),
                header: t('workout.set'),
                id: 'set',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: ({ set }) =>
                    set
                        ? (setResultText(text, set, {
                              unitDistance,
                              unitWeight,
                          }) ?? undefined)
                        : undefined,
                cell: ({ getValue }) => {
                    const result = getValue();
                    return typeof result === 'string' ? (
                        <span className="font-semibold">{result}</span>
                    ) : (
                        <MissingValue />
                    );
                },
                header: t('workout.result'),
                id: 'result',
                meta: { kind: DataTableColumnKind.Number },
            },
            numberColumn('rpe', 'RPE'),
            ...(hasAny('rir') ? [numberColumn('rir', 'RIR')] : []),
            ...(hasAny('tempo')
                ? [
                      {
                          accessorFn: ({ set }: WorkoutLine) =>
                              set?.tempo ?? undefined,
                          cell: ({
                              row: { original },
                          }: {
                              row: { original: WorkoutLine };
                          }) => original.set?.tempo ?? <MissingValue />,
                          header: t('workout.tempo'),
                          id: 'tempo',
                          meta: { kind: DataTableColumnKind.Number },
                      },
                  ]
                : []),
        ];

        function numberColumn(
            key: 'rir' | 'rpe',
            header: string,
        ): DataTableColumn<WorkoutLine> {
            return {
                accessorFn: ({ set }) => set?.[key] ?? undefined,
                cell: ({ getValue }) => {
                    const value = getValue();
                    return typeof value === 'number' ? (
                        format.number(value)
                    ) : (
                        <MissingValue />
                    );
                },
                header,
                id: key,
                meta: { kind: DataTableColumnKind.Number },
            };
        }
    }, [exercises, format, t, unitDistance, unitWeight]);
    return (
        <DataTable<WorkoutLine>
            columns={columns}
            data={[...lines]}
            isLoading={isLoading}
            kind={DataTableKind.Sequence}
            narrowLayout={DataTableNarrowLayout.Scroll}
            rowGroupHeading={({ exercise, isEmpty }) =>
                exercise && (
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <Link
                            className="hover:underline"
                            href={routes.lifting.exercise(exercise.slug)}
                        >
                            {exercise.name}
                        </Link>
                        {isEmpty && (
                            <span className="font-normal text-muted-foreground">
                                {t('workout.noSets')}
                            </span>
                        )}
                    </span>
                )
            }
            rowId={({ id }) => id}
            skeletonRows={PENDING_SETS}
        />
    );
}
