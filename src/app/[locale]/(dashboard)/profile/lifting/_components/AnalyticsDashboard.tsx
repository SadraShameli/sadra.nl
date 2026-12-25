'use client';

import { useQuery } from '@tanstack/react-query';
import { subDays } from 'date-fns';
import { ChartColumn, Play } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { SegmentedSwitch } from '~/components/dashboard';
import {
    LoadedContent,
    type LoadedQuery,
    LoadNotice,
} from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { Progress } from '~/components/ui/progress';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { useIsClient } from '~/components/useIsClient';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import {
    tonnageByLocalDay,
    tonnageByLocalWeek,
} from '~/lib/lifting/localDayTrends';
import { StreakAnalyzer } from '~/lib/lifting/math/streak';
import {
    MUSCLE_VALUES,
    type MuscleGroup,
    type UnitWeight,
    type WeekStart,
} from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import {
    ANALYTICS_PERIODS,
    type AnalyticsPeriod,
    DEFAULT_ANALYTICS_PERIOD,
    PERIOD_DAYS,
    periodRange,
    yearRange,
} from './analyticsPeriods';
import {
    DayHeatmap,
    heatmapWeeks,
    PendingDayHeatmap,
} from './shared/DayHeatmap';
import { WeeklyVolumeChart } from './WeeklyVolumeChart';

const DAYS_PER_WEEK = 7;
const HEATMAP_PAST_DAYS = 364;

type Volume = RouterOutputs['lifting']['analytics']['volumePerMuscle'];

export function AnalyticsDashboard({ now }: { readonly now: Date }) {
    const { t } = useText('lifting');
    const api = useTRPC();
    const isClient = useIsClient();
    const [period, setPeriod] = useState(DEFAULT_ANALYTICS_PERIOD);
    const range = useMemo(() => periodRange(period, now), [now, period]);
    const year = useMemo(() => yearRange(now), [now]);
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const training = useQuery(api.lifting.analytics.consistency.queryOptions());
    const volume = useQuery(
        api.lifting.analytics.volumePerMuscle.queryOptions(range),
    );
    const sessions = useQuery(
        api.lifting.analytics.frequencyHeatmap.queryOptions(year),
    );

    if (training.data?.sessions.length === 0) {
        return (
            <EmptyStatePanel
                action={
                    <Button asChild>
                        <Link href={routes.lifting.log}>
                            <Play />
                            {t('shared.startWorkout')}
                        </Link>
                    </Button>
                }
                description={t('analytics.emptyDescription')}
                icon={ChartColumn}
                title={t('analytics.emptyTitle')}
            />
        );
    }

    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const weekStart = settings.data?.weekStart ?? 'mon';
    const isPending = !isClient || settings.isPending;
    const weeks = PERIOD_DAYS[period] / DAYS_PER_WEEK;
    return (
        <div className="flex flex-col gap-6">
            <SegmentedSwitch
                className="max-md:w-full max-md:*:flex-1"
                label={t('analytics.period')}
                onValueChange={setPeriod}
                options={ANALYTICS_PERIODS.map((value) => ({
                    label: t(`analytics.periods.${value}`),
                    value,
                }))}
                value={period}
            />
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadNotice noun={t('nouns.streaks')} query={training} />
            <LoadNotice noun={t('nouns.trainingVolume')} query={volume} />
            <TrainingFigures
                isLoading={
                    isPending || isWaiting(training) || isWaiting(volume)
                }
                now={now}
                period={period}
                training={training.data}
                unitWeight={unitWeight}
                volume={volume.data}
            />
            <ToolPanel title={t('analytics.weeklyVolume')}>
                <LoadedContent
                    noun={t('nouns.frequencyHeatmap')}
                    query={sessions}
                >
                    {isPending || sessions.data === undefined ? (
                        <ChartSkeleton />
                    ) : (
                        <WeeklyVolumeChart
                            unitWeight={unitWeight}
                            weeks={tonnageByLocalWeek(sessions.data, {
                                from: subDays(now, PERIOD_DAYS[period] - 1),
                                to: now,
                                weekStart,
                            })}
                        />
                    )}
                </LoadedContent>
            </ToolPanel>
            {!isFailed(volume) && (
                <ToolPanel
                    info={t('analytics.setsPerMuscleInfo')}
                    title={t('analytics.setsPerMuscle')}
                >
                    <SetsPerMuscle volume={volume.data} weeks={weeks} />
                </ToolPanel>
            )}
            {!isFailed(sessions) && (
                <ToolPanel title={t('analytics.dailyVolume')}>
                    {isPending || sessions.data === undefined ? (
                        <PendingDayHeatmap weekStart={weekStart} />
                    ) : (
                        <DailyVolume
                            now={now}
                            sessions={sessions.data}
                            unitWeight={unitWeight}
                            weekStart={weekStart}
                        />
                    )}
                </ToolPanel>
            )}
        </div>
    );
}

function DailyVolume({
    now,
    sessions,
    unitWeight,
    weekStart,
}: {
    readonly now: Date;
    readonly sessions: RouterOutputs['lifting']['analytics']['frequencyHeatmap'];
    readonly unitWeight: UnitWeight;
    readonly weekStart: WeekStart;
}) {
    const { format, t } = useText('lifting');
    const weeks = useMemo(
        () =>
            heatmapWeeks({
                from: subDays(now, HEATMAP_PAST_DAYS),
                to: now,
                valueByDate: tonnageByLocalDay(sessions),
                weekStart,
            }),
        [now, sessions, weekStart],
    );
    return (
        <DayHeatmap
            describe={({ date, value }) =>
                value > 0
                    ? `${date}, ${WeightUnit.format(format, value, unitWeight)}`
                    : t('analytics.restDay', { date })
            }
            weeks={weeks}
            weekStart={weekStart}
        />
    );
}

function isFailed({ data, isError }: LoadedQuery): boolean {
    return isError && data === undefined;
}

function isWaiting(query: LoadedQuery): boolean {
    return query.data === undefined && !query.isError;
}

function MuscleRow({
    bar,
    name,
    value,
}: {
    readonly bar: React.ReactNode;
    readonly name: React.ReactNode;
    readonly value: React.ReactNode;
}) {
    return (
        <li className="flex items-center gap-3 text-sm">
            <span className="w-32 text-muted-foreground">{name}</span>
            {bar}
            <span className="w-10 text-right tabular-nums">{value}</span>
        </li>
    );
}

function musclesByVolume(
    setsPerMuscle: Volume['setsPerMuscle'],
): readonly { readonly muscle: MuscleGroup; readonly sets: number }[] {
    return MUSCLE_VALUES.map((muscle) => ({
        muscle,
        sets: setsPerMuscle[muscle],
    })).toSorted((first, second) => second.sets - first.sets);
}

function SetsPerMuscle({
    volume,
    weeks,
}: {
    readonly volume: undefined | Volume;
    readonly weeks: number;
}) {
    const { format, t } = useText('lifting');
    if (volume === undefined) {
        return (
            <ul className="flex flex-col gap-2">
                {MUSCLE_VALUES.map((muscle) => (
                    <MuscleRow
                        bar={<Skeleton className="h-1.5 flex-1" />}
                        key={muscle}
                        name={<SkeletonText className="w-16" />}
                        value={<SkeletonText className="w-6" />}
                    />
                ))}
            </ul>
        );
    }
    const muscles = musclesByVolume(volume.setsPerMuscle);
    const most = Math.max(1, ...muscles.map(({ sets }) => sets));
    return (
        <ul className="flex flex-col gap-2">
            {muscles.map(({ muscle, sets }) => (
                <MuscleRow
                    bar={
                        <Progress
                            aria-label={t(`labels.muscles.${muscle}`)}
                            className="flex-1"
                            value={(sets / most) * 100}
                        />
                    }
                    key={muscle}
                    name={t(`labels.muscles.${muscle}`)}
                    value={format.number(sets / weeks, 1)}
                />
            ))}
        </ul>
    );
}

function TrainingFigures({
    isLoading,
    now,
    period,
    training,
    unitWeight,
    volume,
}: {
    readonly isLoading: boolean;
    readonly now: Date;
    readonly period: AnalyticsPeriod;
    readonly training:
        RouterOutputs['lifting']['analytics']['consistency'] | undefined;
    readonly unitWeight: UnitWeight;
    readonly volume: undefined | Volume;
}) {
    const { format, t } = useText('lifting');
    const figures = useMemo(() => {
        if (training === undefined || isLoading) return null;
        const analyzer = new StreakAnalyzer(training.weekStart);
        const from = subDays(now, PERIOD_DAYS[period]);
        return {
            longest: analyzer.longestStreak(training.sessions),
            streak: analyzer.currentStreak(training.sessions, now),
            workouts: training.sessions.filter((session) => session >= from)
                .length,
        };
    }, [isLoading, now, period, training]);
    const tonnageKg = volume?.tonnageKg;
    return (
        <StatStrip
            isLoading={isLoading}
            isStackedOnPhone
            items={[
                {
                    caption: figures
                        ? t(
                              figures.streak === figures.longest
                                  ? 'analytics.streakIsLongest'
                                  : 'analytics.longestStreak',
                              { count: figures.longest },
                          )
                        : '\u{A0}',
                    id: 'streak',
                    label: t('shared.currentStreak'),
                    value: figures ? (
                        t('shared.weeks', { count: figures.streak })
                    ) : (
                        <MissingValue />
                    ),
                },
                {
                    caption: figures
                        ? t('analytics.workoutsInPeriod', {
                              count: figures.workouts,
                          })
                        : '\u{A0}',
                    id: 'workouts-per-week',
                    label: t('analytics.workoutsPerWeek'),
                    value: figures ? (
                        format.number(
                            (figures.workouts * DAYS_PER_WEEK) /
                                PERIOD_DAYS[period],
                            1,
                        )
                    ) : (
                        <MissingValue />
                    ),
                },
                {
                    caption:
                        figures && tonnageKg !== undefined
                            ? t('analytics.volumePerWorkout', {
                                  weight: WeightUnit.format(
                                      format,
                                      tonnageKg / Math.max(1, figures.workouts),
                                      unitWeight,
                                  ),
                              })
                            : '\u{A0}',
                    id: 'volume',
                    label: t('shared.volume'),
                    value:
                        tonnageKg === undefined ? (
                            <MissingValue />
                        ) : (
                            WeightUnit.format(format, tonnageKg, unitWeight)
                        ),
                },
            ]}
        />
    );
}
