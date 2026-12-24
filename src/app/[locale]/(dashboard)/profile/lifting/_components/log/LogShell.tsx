'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Dumbbell, Flag, Play, Square } from 'lucide-react';
import { useEffect, useState } from 'react';

import { PENDING_WORKOUT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { RestTimerOverlay } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/RestTimerOverlay';
import { LoadNotice } from '~/components/LoadedContent';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import {
    UNIT_DISTANCE_VALUES,
    UNIT_WEIGHT_VALUES,
    type UnitDistance,
    type UnitWeight,
} from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { AddExerciseSheet } from './AddExerciseSheet';
import { ExerciseCard } from './ExerciseCard';

interface LogShellProperties {
    initialSettings: Settings;
}

type Settings = RouterOutputs['lifting']['settings']['get'];

export function LogShell({ initialSettings }: LogShellProperties) {
    const { format, t } = useText('lifting');
    const isPagePending = useIsPagePending();
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const activeWorkout = useQuery(
        api.lifting.workout.getActive.queryOptions(),
    );
    const startWorkout = useMutation(
        api.lifting.workout.start.mutationOptions({
            onSuccess: () =>
                queryClient.invalidateQueries(
                    api.lifting.workout.getActive.pathFilter(),
                ),
        }),
    );
    const endWorkout = useMutation(
        api.lifting.workout.end.mutationOptions({
            onSuccess: async () => {
                await queryClient.invalidateQueries(
                    api.lifting.workout.getActive.pathFilter(),
                );
                router.push(routes.lifting.history);
            },
        }),
    );
    const exerciseAddition = useMutation(
        api.lifting.workout.addExercise.mutationOptions({
            onSuccess: () =>
                queryClient.invalidateQueries(
                    api.lifting.workout.getActive.pathFilter(),
                ),
        }),
    );

    const [timerOpen, setTimerOpen] = useState(false);
    const [timerSeconds, setTimerSeconds] = useState(
        initialSettings.defaultRestSeconds,
    );
    const [elapsedMs, setElapsedMs] = useState<number>();

    useEffect(() => {
        const w = activeWorkout.data;
        if (!w) return;
        const startMs = new Date(w.startedAt).getTime();
        setElapsedMs(Date.now() - startMs);
        const tick = setInterval(() => {
            setElapsedMs(Date.now() - startMs);
        }, 1000);
        return () => clearInterval(tick);
    }, [activeWorkout.data]);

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
            <div>
                <EmptyStatePanel
                    action={
                        <Button
                            className="gap-2"
                            disabled={startWorkout.isPending}
                            onClick={() => startWorkout.mutate({})}
                            type="button"
                        >
                            <Play className="size-4" />
                            {t(
                                startWorkout.isPending
                                    ? 'shared.starting'
                                    : 'shared.startWorkout',
                            )}
                        </Button>
                    }
                    description={t('log.emptyDescription')}
                    icon={Dumbbell}
                    title={t('log.emptyTitle')}
                />
            </div>
        );
    }

    const unitWeight = normalizeUnitWeight(initialSettings.unitWeight);
    const exercisePicker = (
        <AddExerciseSheet
            onAdd={(exerciseId) =>
                exerciseAddition.mutate({
                    exerciseId,
                    workoutId: workout.id,
                })
            }
        />
    );
    const unitDistance = normalizeUnitDistance(initialSettings.unitDistance);

    return (
        <div className="pb-8">
            <LoadNotice
                className="mb-4"
                noun={t('nouns.activeWorkout')}
                query={activeWorkout}
            />
            <header className="sticky top-0 z-10 -mx-4 mb-4 flex items-center justify-between gap-2 border-b border-border/40 bg-background/80 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-lg sm:border sm:px-5">
                <div className="flex items-center gap-3">
                    <Clock className="size-4 text-muted-foreground" />
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {t('log.elapsed')}
                        </p>
                        <p className="text-lg font-semibold tabular-nums">
                            {elapsedMs === undefined ? (
                                <SkeletonText className="w-16" />
                            ) : (
                                DurationFormat.elapsedSince(
                                    format,
                                    0,
                                    elapsedMs,
                                )
                            )}
                        </p>
                    </div>
                </div>
                <Button
                    className="gap-1"
                    disabled={endWorkout.isPending}
                    onClick={() => endWorkout.mutate({ id: workout.id })}
                    type="button"
                    variant="outline"
                >
                    <Flag className="size-4" />
                    {t(endWorkout.isPending ? 'log.finishing' : 'log.finish')}
                </Button>
            </header>

            {workout.exercises.length === 0 ? (
                <EmptyStatePanel
                    action={exercisePicker}
                    description={t('log.exercisesEmptyDescription')}
                    icon={Dumbbell}
                    title={t('log.exercisesEmptyTitle')}
                />
            ) : (
                <>
                    <ul className="flex flex-col gap-4">
                        {workout.exercises.map((wex) => (
                            <li key={wex.id}>
                                <ExerciseCard
                                    availablePlatesKg={
                                        initialSettings.availablePlatesKg
                                    }
                                    barWeightKg={initialSettings.barWeightKg}
                                    defaultRestSeconds={
                                        initialSettings.defaultRestSeconds
                                    }
                                    onRequestRest={(seconds) => {
                                        setTimerSeconds(seconds);
                                        setTimerOpen(true);
                                    }}
                                    unitDistance={unitDistance}
                                    unitWeight={unitWeight}
                                    workoutExercise={wex}
                                />
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6">{exercisePicker}</div>
                </>
            )}

            <div className="fixed inset-x-0 bottom-4 z-20 flex justify-center px-4 sm:hidden">
                <Button
                    className={cn(
                        'flex h-12 w-full items-center justify-center gap-2 rounded-full shadow-lg',
                    )}
                    onClick={() => endWorkout.mutate({ id: workout.id })}
                    type="button"
                    variant="outline"
                >
                    <Square className="size-4" /> {t('log.finishWorkout')}
                </Button>
            </div>

            <RestTimerOverlay
                onClose={() => setTimerOpen(false)}
                open={timerOpen}
                seconds={timerSeconds}
            />
        </div>
    );
}

function normalizeUnitDistance(value: string): UnitDistance {
    const trimmed = value.trim() as UnitDistance;
    return UNIT_DISTANCE_VALUES.includes(trimmed) ? trimmed : 'm';
}

function normalizeUnitWeight(value: string): UnitWeight {
    const trimmed = value.trim() as UnitWeight;
    return UNIT_WEIGHT_VALUES.includes(trimmed) ? trimmed : 'kg';
}
