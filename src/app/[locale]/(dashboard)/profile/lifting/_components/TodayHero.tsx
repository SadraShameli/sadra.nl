'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Play, Trophy } from 'lucide-react';
import { useMemo } from 'react';
import { toast } from 'sonner';

import { recentPrTableColumns } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/prTableColumns';
import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { DataTable } from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { useIsClient } from '~/components/useIsClient';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { StreakAnalyzer } from '~/lib/lifting/math/streak';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

const SHOWN_RECORDS = 5;

export function TodayHero() {
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const summary = useQuery(api.lifting.analytics.summaryHero.queryOptions());
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const isClient = useIsClient();
    const training = isClient ? summary.data : undefined;
    const streaks = new StreakAnalyzer(training?.weekStart);
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const recordColumns = useMemo(
        () => recentPrTableColumns({ format, t }, unitWeight),
        [format, t, unitWeight],
    );
    const hasTrained = summary.data?.sessions.length !== 0;

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <WorkoutCard />
            <LoadedContent noun={t('nouns.trainingSummary')} query={summary}>
                <ToolPanel title={t('shared.recentPrs')}>
                    {summary.data?.recentPrs.length === 0 ? (
                        <EmptyState
                            description={t('today.prsEmptyDescription')}
                            icon={Trophy}
                            title={t('shared.noPrsYet')}
                        />
                    ) : (
                        <DataTable
                            columns={recordColumns}
                            data={summary.data?.recentPrs ?? []}
                            initialSorting={[{ desc: true, id: 'achievedAt' }]}
                            isLoading={summary.isPending || settings.isPending}
                            rowId={({ id }) => id}
                            skeletonRows={SHOWN_RECORDS}
                        />
                    )}
                </ToolPanel>
                {hasTrained && (
                    <StatStrip
                        isLoading={training === undefined}
                        items={[
                            {
                                id: 'current-streak',
                                label: t('shared.currentStreak'),
                                value:
                                    training &&
                                    t('shared.weeks', {
                                        count: streaks.currentStreak(
                                            training.sessions,
                                        ),
                                    }),
                            },
                            {
                                id: 'sessions-this-week',
                                label: t('today.sessionsThisWeek'),
                                value:
                                    training &&
                                    format.count(
                                        streaks.sessionsPerWeek(
                                            training.sessions,
                                            1,
                                        ),
                                    ),
                            },
                            {
                                id: 'last-workout',
                                label: t('today.lastWorkout'),
                                value: training?.lastWorkout ? (
                                    format.dayMonth(
                                        training.lastWorkout.startedAt,
                                    )
                                ) : (
                                    <MissingValue />
                                ),
                            },
                        ]}
                    />
                )}
            </LoadedContent>
        </div>
    );
}

function WorkoutCard() {
    const { t } = useText('lifting');
    const formatDateTime = useDisplayDateTime();
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const active = useQuery(api.lifting.workout.getActive.queryOptions());
    const routines = useQuery(api.lifting.routine.list.queryOptions());
    const start = useMutation(
        api.lifting.workout.start.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                await queryClient.invalidateQueries(
                    api.lifting.workout.pathFilter(),
                );
                router.push(routes.lifting.log);
            },
        }),
    );
    const workout = active.data;
    return (
        <Card>
            <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 flex-col gap-1">
                    <ToolSectionHeading>
                        {active.isPending ? (
                            <SkeletonText className="w-36" />
                        ) : (
                            t(
                                workout
                                    ? 'today.currentWorkout'
                                    : 'today.startAWorkout',
                            )
                        )}
                    </ToolSectionHeading>
                    <p className="m-0 text-sm text-muted-foreground">
                        {active.isPending ? (
                            <SkeletonText className="w-60" />
                        ) : workout ? (
                            t('today.openSince', {
                                date: formatDateTime(workout.startedAt),
                                name: workoutName({ t }, workout),
                            })
                        ) : (
                            t('today.startHint')
                        )}
                    </p>
                    <LoadNotice
                        noun={t('nouns.activeWorkout')}
                        query={active}
                    />
                </div>
                <div className="flex flex-col gap-2 md:shrink-0 md:flex-row-reverse">
                    {active.isPending ? (
                        <Button inert type="button">
                            <Play />
                            <span className="relative">
                                <span aria-hidden className="invisible">
                                    {t('shared.startWorkout')}
                                </span>
                                <SkeletonText className="absolute inset-0 my-auto w-full bg-current/30" />
                            </span>
                        </Button>
                    ) : workout ? (
                        <Button asChild>
                            <Link href={routes.lifting.log}>
                                <Play />
                                {t('today.resume')}
                            </Link>
                        </Button>
                    ) : active.isError ? null : (
                        <Button
                            disabled={start.isPending}
                            onClick={() => start.mutate({})}
                            type="button"
                        >
                            <Play />
                            {t(
                                start.isPending
                                    ? 'shared.starting'
                                    : 'shared.startWorkout',
                            )}
                        </Button>
                    )}
                    <Button asChild variant="outline">
                        <Link href={routes.lifting.programs}>
                            {t('today.pickProgram')}
                        </Link>
                    </Button>
                    {routines.data?.length !== 0 && (
                        <Button asChild variant="outline">
                            <Link href={routes.lifting.routines}>
                                {t('today.fromRoutine')}
                            </Link>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
