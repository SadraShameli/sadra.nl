'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Flag } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { PENDING_WORKOUT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { StartWorkoutButton } from '~/app/[locale]/(dashboard)/profile/lifting/_components/StartWorkoutButton';
import { LoadNotice } from '~/components/LoadedContent';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { Button } from '~/components/ui/button';
import { ConfirmDialog, ConfirmTone } from '~/components/ui/confirm-dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { AddExerciseSheet } from './AddExerciseSheet';
import { ExerciseCard } from './ExerciseCard';
import { type Rest, RestTimer } from './RestTimer';

type ActiveWorkout = NonNullable<
    RouterOutputs['lifting']['workout']['getActive']
>;
type Settings = RouterOutputs['lifting']['settings']['get'];

const NO_SETS: ReadonlySet<string> = new Set();

const FORGOTTEN_AFTER_MS = 4 * 60 * 60 * 1000;

export function LogShell({
    initialSettings,
}: {
    readonly initialSettings: Settings;
}) {
    const { t } = useText('lifting');
    const isPagePending = useIsPagePending();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const activeWorkout = useQuery(
        api.lifting.workout.getActive.queryOptions(),
    );
    const addExercise = useMutation(
        api.lifting.workout.addExercise.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () =>
                queryClient.invalidateQueries(
                    api.lifting.workout.getActive.pathFilter(),
                ),
        }),
    );
    const [rest, setRest] = useState<null | Rest>(null);
    const closeRest = useCallback(() => setRest(null), []);
    const [unsavedSets, setUnsavedSets] = useState(NO_SETS);
    const markUnsaved = useCallback((setId: string, isUnsaved: boolean) => {
        setUnsavedSets((current) => {
            if (current.has(setId) === isUnsaved) return current;
            const next = new Set(current);
            if (isUnsaved) next.add(setId);
            else next.delete(setId);
            return next;
        });
    }, []);

    if (!isPagePending && activeWorkout.isPending) {
        return (
            <PendingPage>
                <LogShell initialSettings={initialSettings} />
            </PendingPage>
        );
    }

    const workout = isPagePending ? PENDING_WORKOUT : activeWorkout.data;

    if (!workout && activeWorkout.isError) {
        return (
            <LoadNotice noun={t('nouns.activeWorkout')} query={activeWorkout} />
        );
    }

    if (!workout) {
        return (
            <EmptyStatePanel
                action={<StartWorkoutButton />}
                description={t('log.emptyDescription')}
                icon={THING_ICON[Thing.Workout]}
                title={t('log.emptyTitle')}
            />
        );
    }

    const exercisePicker = (
        <AddExerciseSheet
            onAdd={(exercise) =>
                addExercise.mutate({
                    exerciseId: exercise.id,
                    workoutId: workout.id,
                })
            }
        />
    );

    return (
        <div className="flex flex-col gap-6 pb-24">
            <LoadNotice noun={t('nouns.activeWorkout')} query={activeWorkout} />
            <WorkoutBar unsavedCount={unsavedSets.size} workout={workout} />
            {workout.exercises.length === 0 ? (
                <EmptyStatePanel
                    action={exercisePicker}
                    description={t('log.exercisesEmptyDescription')}
                    icon={THING_ICON[Thing.Exercise]}
                    title={t('log.exercisesEmptyTitle')}
                />
            ) : (
                <>
                    <ul className="flex flex-col gap-6">
                        {workout.exercises.map((workoutExercise) => (
                            <li key={workoutExercise.id}>
                                <ExerciseCard
                                    availablePlatesKg={
                                        initialSettings.availablePlatesKg
                                    }
                                    barWeightKg={initialSettings.barWeightKg}
                                    defaultRestSeconds={
                                        initialSettings.defaultRestSeconds
                                    }
                                    onRequestRest={(seconds) =>
                                        setRest({
                                            seconds,
                                            startedAt: Date.now(),
                                        })
                                    }
                                    onUnsavedChange={markUnsaved}
                                    unitDistance={initialSettings.unitDistance}
                                    unitWeight={initialSettings.unitWeight}
                                    workoutExercise={workoutExercise}
                                />
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-col md:items-start">
                        {exercisePicker}
                    </div>
                </>
            )}
            {rest !== null && rest.seconds > 0 && (
                <RestTimer
                    key={rest.startedAt}
                    onClose={closeRest}
                    rest={rest}
                />
            )}
        </div>
    );
}

function FinishButton({
    forgottenFor,
    unsavedCount,
    workout,
}: {
    readonly forgottenFor: null | string;
    readonly unsavedCount: number;
    readonly workout: ActiveWorkout;
}) {
    const { t } = useText('lifting');
    const formatDateTime = useDisplayDateTime();
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [isAsking, setIsAsking] = useState(false);
    const finish = useMutation(
        api.lifting.workout.end.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                router.push(routes.lifting.history);
                await queryClient.invalidateQueries(api.lifting.pathFilter());
            },
        }),
    );
    const discard = useMutation(
        api.lifting.workout.discard.mutationOptions({
            onError: async (error) => {
                toast.error(error.message);
                await queryClient.invalidateQueries(
                    api.lifting.workout.getActive.pathFilter(),
                );
            },
            onSuccess: async () => {
                toast.success(t('shared.workoutDeleted'));
                await queryClient.invalidateQueries(api.lifting.pathFilter());
            },
        }),
    );
    const name = workoutName({ t }, workout);
    const sets = workout.exercises.flatMap((exercise) => exercise.sets);
    if (sets.length === 0) {
        return (
            <ConfirmDialog
                cancelLabel={t('log.keepWorkout')}
                confirmLabel={t('shared.delete')}
                description={t('log.discardDescription')}
                isPending={discard.isPending}
                onConfirm={() => discard.mutate({ id: workout.id })}
                title={t('log.discardTitle', { name })}
            >
                <Button disabled={discard.isPending} type="button">
                    <Flag />
                    {t('log.finish')}
                </Button>
            </ConfirmDialog>
        );
    }
    const openSets = sets.filter(({ completedAt }) => completedAt === null);
    const lastSetAt = forgottenFor === null ? undefined : lastCompletedAt(sets);
    const end = () => finish.mutate({ endedAt: lastSetAt, id: workout.id });
    return (
        <>
            <Button
                disabled={finish.isPending}
                onClick={() => {
                    if (
                        lastSetAt !== undefined ||
                        openSets.length > 0 ||
                        unsavedCount > 0
                    )
                        setIsAsking(true);
                    else end();
                }}
                type="button"
            >
                <Flag />
                {t(finish.isPending ? 'log.finishing' : 'log.finish')}
            </Button>
            <ConfirmDialog
                confirmLabel={t('log.finishWorkout')}
                description={[
                    openSets.length > 0 &&
                        t('log.finishOpenSets', { count: openSets.length }),
                    unsavedCount > 0 &&
                        t('log.finishUnsavedSets', { count: unsavedCount }),
                    lastSetAt !== undefined &&
                        t('log.finishAtLastSet', {
                            date: formatDateTime(lastSetAt),
                        }),
                    forgottenFor !== null &&
                        lastSetAt === undefined &&
                        t('log.finishNow', { duration: forgottenFor }),
                ]
                    .filter(Boolean)
                    .join(' ')}
                isPending={finish.isPending}
                onConfirm={end}
                onOpenChange={setIsAsking}
                open={isAsking}
                title={t('log.finishTitle', { name })}
                tone={ConfirmTone.Default}
            />
        </>
    );
}

function lastCompletedAt(
    sets: readonly { readonly completedAt: Date | null }[],
): Date | undefined {
    const times = sets.flatMap(({ completedAt }) =>
        completedAt === null ? [] : [completedAt.getTime()],
    );
    return times.length === 0 ? undefined : new Date(Math.max(...times));
}

function WorkoutBar({
    unsavedCount,
    workout,
}: {
    readonly unsavedCount: number;
    readonly workout: ActiveWorkout;
}) {
    const { format, t } = useText('lifting');
    const isPending = useIsPagePending();
    const formatDateTime = useDisplayDateTime();
    const [now, setNow] = useState<number>();
    useEffect(() => {
        if (isPending) return;
        setNow(Date.now());
        const tick = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(tick);
    }, [isPending]);
    const startedAt = workout.startedAt.getTime();
    const isForgotten =
        now !== undefined && now - startedAt > FORGOTTEN_AFTER_MS;
    return (
        <div
            className="sticky top-14 z-10 -mx-4 flex items-center justify-between gap-4 border-y border-line bg-ground px-4 py-3 lg:-top-6 lg:-mx-6 lg:px-6"
            data-slot="workout-bar"
        >
            <div className="flex min-w-0 flex-col gap-0.5">
                <p className="m-0 truncate font-semibold">
                    {isPending ? (
                        <SkeletonText className="w-24" />
                    ) : (
                        workoutName({ t }, workout)
                    )}
                </p>
                <p className="m-0 text-sm text-muted-foreground tabular-nums">
                    {now === undefined ? (
                        <SkeletonText className="w-28" />
                    ) : isForgotten ? (
                        t('log.openSince', {
                            date: formatDateTime(workout.startedAt),
                        })
                    ) : (
                        DurationFormat.elapsedSince(format, startedAt, now)
                    )}
                </p>
            </div>
            <FinishButton
                forgottenFor={
                    isForgotten
                        ? DurationFormat.elapsedSince(format, startedAt, now)
                        : null
                }
                unsavedCount={unsavedCount}
                workout={workout}
            />
        </div>
    );
}
