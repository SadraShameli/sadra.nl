'use client';
import { useQuery } from '@tanstack/react-query';
import { CalendarRange, Dumbbell } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';

import {
    DayHeatmap,
    DayHeatmapSkeleton,
    heatmapDays,
} from '~/app/(app)/lifting/_components/shared/DayHeatmap';
import {
    LoadedContent,
    type LoadedQuery,
    LoadNotice,
} from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { PanelErrorBoundary } from '~/components/PanelErrorBoundary';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState } from '~/components/ui/empty-state';
import { Progress } from '~/components/ui/progress';
import { Skeleton } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { WeightUnit } from '~/lib/lifting/format';
import { tonnageByLocalDay } from '~/lib/lifting/localDayTrends';
import { StreakAnalyzer } from '~/lib/lifting/math/streak';
import {
    MUSCLE_VALUES,
    type UnitWeight,
    type WeekStart,
} from '~/lib/lifting/types';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

const TRAILING_WEEKS = 4;

interface Consistency {
    readonly currentStreak: number;
    readonly longestStreak: number;
    readonly sessionsPerWeek: number;
}

export function AnalyticsDashboard({
    range,
}: {
    readonly range: { from: Date; to: Date };
}) {
    const api = useTRPC();

    const volume = useQuery(
        api.lifting.analytics.volumePerMuscle.queryOptions(range),
    );
    const consistency = useQuery(
        api.lifting.analytics.consistency.queryOptions(),
    );
    const heatmap = useQuery(
        api.lifting.analytics.frequencyHeatmap.queryOptions(range),
    );
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const isClient = useIsClient();
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const weekStart = settings.data?.weekStart ?? 'mon';

    return (
        <AnalyticsPanels
            consistency={
                isClient && consistency.data
                    ? consistencyOf(consistency.data)
                    : undefined
            }
            heatmap={
                <LoadedContent noun="the frequency heatmap" query={heatmap}>
                    <FrequencyHeatmap
                        data={heatmap.data}
                        from={range.from}
                        isLoading={!isClient || heatmap.isLoading}
                        to={range.to}
                        unitWeight={unitWeight}
                        weekStart={weekStart}
                    />
                </LoadedContent>
            }
            isConsistencyFailed={isUnavailable(consistency)}
            isVolumeFailed={isUnavailable(volume)}
            notices={
                <>
                    <LoadNotice noun="your unit settings" query={settings} />
                    <LoadNotice noun="your streaks" query={consistency} />
                    <LoadNotice noun="your training volume" query={volume} />
                </>
            }
            unitWeight={unitWeight}
            volume={volume.data}
        />
    );
}

export function AnalyticsDashboardSkeleton() {
    return <AnalyticsPanels heatmap={<DayHeatmapSkeleton />} />;
}

function AnalyticsPanels({
    consistency,
    heatmap,
    isConsistencyFailed = false,
    isVolumeFailed = false,
    notices,
    unitWeight = 'kg',
    volume,
}: {
    readonly consistency?: Consistency;
    readonly heatmap: ReactNode;
    readonly isConsistencyFailed?: boolean;
    readonly isVolumeFailed?: boolean;
    readonly notices?: ReactNode;
    readonly unitWeight?: UnitWeight;
    readonly volume?: RouterOutputs['lifting']['analytics']['volumePerMuscle'];
}) {
    return (
        <div className="flex flex-col gap-6">
            {notices}
            <PanelErrorBoundary section="Training stats">
                <StatStrip
                    isLoading={
                        (consistency === undefined && !isConsistencyFailed) ||
                        (volume === undefined && !isVolumeFailed)
                    }
                    items={[
                        {
                            id: 'current-streak',
                            label: 'Current streak',
                            value: consistency ? (
                                `${consistency.currentStreak} wk`
                            ) : (
                                <MissingValue />
                            ),
                        },
                        {
                            id: 'longest-streak',
                            label: 'Longest streak',
                            value: consistency ? (
                                `${consistency.longestStreak} wk`
                            ) : (
                                <MissingValue />
                            ),
                        },
                        {
                            id: 'sessions-per-week',
                            label: 'Sessions / week',
                            value: consistency?.sessionsPerWeek.toFixed(1) ?? (
                                <MissingValue />
                            ),
                        },
                        {
                            id: 'tonnage',
                            label: 'Tonnage (90d)',
                            value: volume ? (
                                WeightUnit.format(volume.tonnageKg, unitWeight)
                            ) : (
                                <MissingValue />
                            ),
                        },
                    ]}
                    size={StatStripSize.Large}
                />
            </PanelErrorBoundary>

            {!isVolumeFailed && (
                <PanelErrorBoundary section="Sets per muscle">
                    <ToolPanel title="Sets per muscle (last 90 days)">
                        {volume !== undefined &&
                        MUSCLE_VALUES.every(
                            (m) => volume.setsPerMuscle[m] === 0,
                        ) ? (
                            <EmptyState
                                description="Log a workout to see how your sets spread across muscles."
                                icon={Dumbbell}
                                title="No sets yet"
                            />
                        ) : (
                            <div className="flex flex-col gap-2">
                                {MUSCLE_VALUES.map((m) => {
                                    const sets = volume?.setsPerMuscle[m] ?? 0;
                                    return (
                                        <div
                                            className="flex items-center gap-3"
                                            key={m}
                                        >
                                            <span className="w-24 text-xs text-muted-foreground capitalize">
                                                {m}
                                            </span>
                                            {volume ? (
                                                <>
                                                    <Progress
                                                        className="h-2 flex-1"
                                                        value={Math.min(
                                                            100,
                                                            sets * 5,
                                                        )}
                                                    />
                                                    <span className="w-10 text-right text-xs tabular-nums">
                                                        {sets}
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <Skeleton className="h-2 flex-1" />
                                                    <Skeleton className="h-4 w-10" />
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </ToolPanel>
                </PanelErrorBoundary>
            )}

            <PanelErrorBoundary section="Frequency heatmap">
                <ToolPanel title="Frequency heatmap">{heatmap}</ToolPanel>
            </PanelErrorBoundary>
        </div>
    );
}

function consistencyOf({
    sessions,
    weekStart,
}: RouterOutputs['lifting']['analytics']['consistency']): Consistency {
    const analyzer = new StreakAnalyzer(weekStart);
    return {
        currentStreak: analyzer.currentStreak(sessions),
        longestStreak: analyzer.longestStreak(sessions),
        sessionsPerWeek: analyzer.sessionsPerWeek(sessions, TRAILING_WEEKS),
    };
}

function FrequencyHeatmap({
    data,
    from,
    isLoading,
    to,
    unitWeight,
    weekStart,
}: {
    data: undefined | { startedAt: Date; tonnageKg: number }[];
    from: Date;
    isLoading: boolean;
    to: Date;
    unitWeight: UnitWeight;
    weekStart: WeekStart;
}) {
    const days = useMemo(
        () =>
            data &&
            heatmapDays({
                from,
                to,
                valueByDate: tonnageByLocalDay(data),
                weekStart,
            }),
        [data, from, to, weekStart],
    );

    if (isLoading) {
        return <DayHeatmapSkeleton />;
    }

    return days?.hasAny ? (
        <DayHeatmap
            describe={(tonnageKg) => WeightUnit.format(tonnageKg, unitWeight)}
            weeks={days.weeks}
            weekStart={weekStart}
        />
    ) : (
        <EmptyState
            description="Log a workout to start filling out the heatmap."
            icon={CalendarRange}
            title="No activity yet"
        />
    );
}

function isUnavailable(query: LoadedQuery): boolean {
    return query.isError && query.data === undefined;
}
