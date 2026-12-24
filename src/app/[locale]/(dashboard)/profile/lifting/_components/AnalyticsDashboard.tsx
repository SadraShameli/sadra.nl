'use client';
import { useQuery } from '@tanstack/react-query';
import { CalendarRange, Dumbbell } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';

import {
    DayHeatmap,
    heatmapDays,
    PendingDayHeatmap,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/DayHeatmap';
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
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { useText } from '~/lib/i18n/useText';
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
const QUARTER_WEEKS = 14;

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
    const { t } = useText('lifting');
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
                <LoadedContent
                    noun={t('nouns.frequencyHeatmap')}
                    query={heatmap}
                >
                    <FrequencyHeatmap
                        data={heatmap.data}
                        from={range.from}
                        isLoading={!isClient || heatmap.isPending}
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
                    <LoadNotice
                        noun={t('nouns.unitSettings')}
                        query={settings}
                    />
                    <LoadNotice noun={t('nouns.streaks')} query={consistency} />
                    <LoadNotice
                        noun={t('nouns.trainingVolume')}
                        query={volume}
                    />
                </>
            }
            unitWeight={unitWeight}
            volume={volume.data}
        />
    );
}

function AnalyticsPanels({
    consistency,
    heatmap,
    isConsistencyFailed,
    isVolumeFailed,
    notices,
    unitWeight,
    volume,
}: {
    readonly consistency: Consistency | undefined;
    readonly heatmap: ReactNode;
    readonly isConsistencyFailed: boolean;
    readonly isVolumeFailed: boolean;
    readonly notices: ReactNode;
    readonly unitWeight: UnitWeight;
    readonly volume:
        RouterOutputs['lifting']['analytics']['volumePerMuscle'] | undefined;
}) {
    const { format, t } = useText('lifting');
    return (
        <div className="flex flex-col gap-6">
            {notices}
            <PanelErrorBoundary section={t('analytics.trainingStats')}>
                <StatStrip
                    isLoading={
                        (consistency === undefined && !isConsistencyFailed) ||
                        (volume === undefined && !isVolumeFailed)
                    }
                    items={[
                        {
                            id: 'current-streak',
                            label: t('shared.currentStreak'),
                            value: consistency ? (
                                t('shared.weeks', {
                                    count: consistency.currentStreak,
                                })
                            ) : (
                                <MissingValue />
                            ),
                        },
                        {
                            id: 'longest-streak',
                            label: t('analytics.longestStreak'),
                            value: consistency ? (
                                t('shared.weeks', {
                                    count: consistency.longestStreak,
                                })
                            ) : (
                                <MissingValue />
                            ),
                        },
                        {
                            id: 'sessions-per-week',
                            label: t('analytics.sessionsPerWeek'),
                            value: consistency ? (
                                format.decimal(
                                    consistency.sessionsPerWeek,
                                    1,
                                    1,
                                )
                            ) : (
                                <MissingValue />
                            ),
                        },
                        {
                            id: 'tonnage',
                            label: t('analytics.tonnage'),
                            value: volume ? (
                                WeightUnit.format(
                                    format,
                                    volume.tonnageKg,
                                    unitWeight,
                                )
                            ) : (
                                <MissingValue />
                            ),
                        },
                    ]}
                    size={StatStripSize.Large}
                />
            </PanelErrorBoundary>

            {!isVolumeFailed && (
                <PanelErrorBoundary section={t('analytics.setsPerMuscle')}>
                    <ToolPanel title={t('analytics.setsPerMuscleTitle')}>
                        {volume !== undefined &&
                        MUSCLE_VALUES.every(
                            (m) => volume.setsPerMuscle[m] === 0,
                        ) ? (
                            <EmptyState
                                description={t(
                                    'analytics.emptySetsDescription',
                                )}
                                icon={Dumbbell}
                                title={t('analytics.emptySetsTitle')}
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
                                                {t(`labels.muscles.${m}`)}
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
                                                        {format.decimal(sets)}
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <Skeleton className="h-2 flex-1" />
                                                    <span className="w-10 text-right text-xs">
                                                        <SkeletonText className="w-5" />
                                                    </span>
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

            <PanelErrorBoundary section={t('analytics.frequencyHeatmap')}>
                <ToolPanel title={t('analytics.frequencyHeatmap')}>
                    {heatmap}
                </ToolPanel>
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
    const { format, t } = useText('lifting');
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
        return (
            <PendingDayHeatmap
                weekCount={QUARTER_WEEKS}
                weekStart={weekStart}
            />
        );
    }

    return days?.hasAny ? (
        <DayHeatmap
            describe={({ date, value }) =>
                `${date} · ${WeightUnit.format(format, value, unitWeight)}`
            }
            weeks={days.weeks}
            weekStart={weekStart}
        />
    ) : (
        <EmptyState
            description={t('analytics.emptyDescription')}
            icon={CalendarRange}
            title={t('analytics.emptyTitle')}
        />
    );
}

function isUnavailable(query: LoadedQuery): boolean {
    return query.isError && query.data === undefined;
}
