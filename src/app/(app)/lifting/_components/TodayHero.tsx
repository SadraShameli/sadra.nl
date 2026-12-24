'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Play, Trophy } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { PrFiltersToolbar } from '~/app/(app)/lifting/_components/shared/PrFiltersToolbar';
import { recentPrTableColumns } from '~/app/(app)/lifting/_components/shared/prTableColumns';
import { usePrFilters } from '~/app/(app)/lifting/_components/shared/usePrFilters';
import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { DataTable } from '~/components/ui/data-table';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { Skeleton } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { StreakAnalyzer } from '~/lib/lifting/math/streak';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

export function TodayHero() {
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
        () => recentPrTableColumns(unitWeight),
        [unitWeight],
    );

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun="your unit settings" query={settings} />
            <LoadedContent noun="your training summary" query={summary}>
                <StatStrip
                    isLoading={training === undefined}
                    items={[
                        {
                            id: 'current-streak',
                            label: 'Current streak',
                            value:
                                training &&
                                `${streaks.currentStreak(training.sessions)} wk`,
                        },
                        {
                            id: 'sessions-this-week',
                            label: 'Sessions this week',
                            value:
                                training &&
                                streaks
                                    .sessionsPerWeek(training.sessions, 1)
                                    .toFixed(0),
                        },
                        {
                            id: 'recent-prs',
                            label: 'Recent PRs',
                            value: summary.data?.recentPrs.length.toString(),
                        },
                    ]}
                    size={StatStripSize.Large}
                />
            </LoadedContent>

            <ToolPanel title="Get started">
                <LoadNotice noun="your active workout" query={active} />
                <div className="flex flex-wrap gap-3">
                    {active.isPending ? (
                        <Skeleton className="h-9 w-40" />
                    ) : active.data ? (
                        <Button asChild className="gap-2">
                            <Link href={routes.lifting.log}>
                                <Activity className="size-4" />
                                Resume {active.data.name ?? 'workout'}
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
                            {start.isPending ? 'Starting…' : 'Start workout'}
                        </Button>
                    )}
                    <Button asChild type="button" variant="outline">
                        <Link href={routes.lifting.routines}>From routine</Link>
                    </Button>
                    <Button asChild type="button" variant="outline">
                        <Link href={routes.lifting.programs}>
                            Pick a program
                        </Link>
                    </Button>
                </div>
            </ToolPanel>

            {!(summary.isError && summary.data === undefined) && (
                <ToolPanel title="Recent PRs">
                    {summary.data?.recentPrs.length === 0 ? (
                        <EmptyState
                            description="Log a heavier set to set your first PR."
                            icon={Trophy}
                            title="No PRs yet"
                        />
                    ) : (
                        <DataTable
                            columns={prColumns}
                            data={prFilters.filteredRows}
                            emptyState={
                                <NoMatchesState icon={Trophy} noun="PRs" />
                            }
                            filterPlaceholder="Search PRs"
                            hasExternalFilters={prFilters.isActive}
                            headerActions={
                                <PrFiltersToolbar filters={prFilters} />
                            }
                            isLoading={summary.isLoading}
                            onResetFilters={prFilters.reset}
                            pageSize={null}
                            rowId={(r) => r.id}
                            showFilter
                            skeletonRows={3}
                        />
                    )}
                </ToolPanel>
            )}
        </div>
    );
}
