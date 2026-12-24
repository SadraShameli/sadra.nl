'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Play, Trophy } from 'lucide-react';
import { useMemo } from 'react';

import { PrFiltersToolbar } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/PrFiltersToolbar';
import { recentPrTableColumns } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/prTableColumns';
import { usePrFilters } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/usePrFilters';
import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { DataTable } from '~/components/ui/data-table';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { StreakAnalyzer } from '~/lib/lifting/math/streak';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

export function TodayHero() {
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const summary = useQuery(api.lifting.analytics.summaryHero.queryOptions());
    const active = useQuery(api.lifting.workout.getActive.queryOptions());
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const isClient = useIsClient();
    const training = isClient ? summary.data : undefined;
    const streaks = new StreakAnalyzer(training?.weekStart);
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const queryClient = useQueryClient();
    const start = useMutation(
        api.lifting.workout.start.mutationOptions({
            onSuccess: () =>
                queryClient.invalidateQueries(
                    api.lifting.workout.getActive.pathFilter(),
                ),
        }),
    );
    const prFilters = usePrFilters(summary.data?.recentPrs);

    const prColumns = useMemo(
        () => recentPrTableColumns({ format, t }, unitWeight),
        [format, t, unitWeight],
    );

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadedContent noun={t('nouns.trainingSummary')} query={summary}>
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
                                format.decimal(
                                    streaks.sessionsPerWeek(
                                        training.sessions,
                                        1,
                                    ),
                                    0,
                                ),
                        },
                        {
                            id: 'recent-prs',
                            label: t('shared.recentPrs'),
                            value: summary.data?.recentPrs.length.toString(),
                        },
                    ]}
                    size={StatStripSize.Large}
                />
            </LoadedContent>

            <ToolPanel title={t('today.getStarted')}>
                <LoadNotice noun={t('nouns.activeWorkout')} query={active} />
                <div className="flex flex-wrap gap-3">
                    {active.isPending ? (
                        <Button className="gap-2" inert type="button">
                            <Play className="size-4" />
                            <span className="relative">
                                <span aria-hidden className="invisible">
                                    {t('shared.startWorkout')}
                                </span>
                                <SkeletonText className="absolute inset-0 my-auto w-full bg-current/30" />
                            </span>
                        </Button>
                    ) : active.data ? (
                        <Button asChild className="gap-2">
                            <Link href={routes.lifting.log}>
                                <Activity className="size-4" />
                                {active.data.name === null
                                    ? t('today.resumeUnnamed')
                                    : t('today.resumeNamed', {
                                          name: active.data.name,
                                      })}
                            </Link>
                        </Button>
                    ) : active.isError ? null : (
                        <Button
                            className="gap-2"
                            disabled={start.isPending}
                            onClick={() => start.mutate({})}
                            type="button"
                        >
                            <Play className="size-4" />
                            {t(
                                start.isPending
                                    ? 'shared.starting'
                                    : 'shared.startWorkout',
                            )}
                        </Button>
                    )}
                    <Button asChild type="button" variant="outline">
                        <Link href={routes.lifting.routines}>
                            {t('today.fromRoutine')}
                        </Link>
                    </Button>
                    <Button asChild type="button" variant="outline">
                        <Link href={routes.lifting.programs}>
                            {t('today.pickProgram')}
                        </Link>
                    </Button>
                </div>
            </ToolPanel>

            {!(summary.isError && summary.data === undefined) && (
                <ToolPanel title={t('shared.recentPrs')}>
                    {summary.data?.recentPrs.length === 0 ? (
                        <EmptyState
                            description={t('today.prsEmptyDescription')}
                            icon={Trophy}
                            title={t('shared.noPrsYet')}
                        />
                    ) : (
                        <DataTable
                            columns={prColumns}
                            data={prFilters.filteredRows}
                            emptyState={
                                <NoMatchesState
                                    icon={Trophy}
                                    noun={t('shared.prs')}
                                />
                            }
                            filterPlaceholder={t('shared.searchPrs')}
                            hasExternalFilters={prFilters.isActive}
                            headerActions={
                                <PrFiltersToolbar filters={prFilters} />
                            }
                            isLoading={summary.isPending}
                            onResetFilters={prFilters.reset}
                            rowId={(r) => r.id}
                            skeletonRows={3}
                        />
                    )}
                </ToolPanel>
            )}
        </div>
    );
}
