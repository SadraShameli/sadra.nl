'use client';
import { useQuery } from '@tanstack/react-query';
import { eachDayOfInterval, getDay } from 'date-fns';
import { CalendarRange, Dumbbell } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';

import { HEAT_LEVEL_CLASS } from '~/app/[locale]/(app)/lifting/_components/shared/heatLevelClass';
import { WEEKDAY_HINTS } from '~/app/[locale]/(app)/lifting/_components/shared/weekdayHints';
import { PanelErrorBoundary } from '~/components/PanelErrorBoundary';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState } from '~/components/ui/empty-state';
import { Progress } from '~/components/ui/progress';
import { Skeleton } from '~/components/ui/skeleton';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/lifting/date-range';
import { WeightUnit } from '~/lib/lifting/format';
import {
    MUSCLE_VALUES,
    type UnitWeight,
    type WeekStart,
} from '~/lib/lifting/types';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { CONSISTENCY_INPUT } from './initialQueries';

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
        api.lifting.analytics.consistency.queryOptions(CONSISTENCY_INPUT),
    );
    const heatmap = useQuery(
        api.lifting.analytics.frequencyHeatmap.queryOptions(range),
    );
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const weekStart = settings.data?.weekStart ?? 'mon';

    return (
        <AnalyticsPanels
            consistency={consistency.data}
            heatmap={
                <FrequencyHeatmap
                    data={heatmap.data}
                    from={range.from}
                    isLoading={heatmap.isLoading}
                    to={range.to}
                    unitWeight={unitWeight}
                    weekStart={weekStart}
                />
            }
            unitWeight={unitWeight}
            volume={volume.data}
        />
    );
}

export function AnalyticsDashboardSkeleton() {
    return <AnalyticsPanels heatmap={<HeatmapSkeleton />} />;
}

function AnalyticsPanels({
    consistency,
    heatmap,
    unitWeight = 'kg',
    volume,
}: {
    readonly consistency?: RouterOutputs['lifting']['analytics']['consistency'];
    readonly heatmap: ReactNode;
    readonly unitWeight?: UnitWeight;
    readonly volume?: RouterOutputs['lifting']['analytics']['volumePerMuscle'];
}) {
    const { format, t } = useText('lifting');
    return (
        <div className="flex flex-col gap-6">
            <PanelErrorBoundary section={t('analytics.trainingStats')}>
                <StatStrip
                    isLoading={
                        consistency === undefined || volume === undefined
                    }
                    items={[
                        {
                            id: 'current-streak',
                            label: t('shared.currentStreak'),
                            value:
                                consistency &&
                                t('shared.weeks', {
                                    count: consistency.currentStreak,
                                }),
                        },
                        {
                            id: 'longest-streak',
                            label: t('analytics.longestStreak'),
                            value:
                                consistency &&
                                t('shared.weeks', {
                                    count: consistency.longestStreak,
                                }),
                        },
                        {
                            id: 'sessions-per-week',
                            label: t('analytics.sessionsPerWeek'),
                            value:
                                consistency &&
                                format.decimal(
                                    consistency.sessionsPerWeek,
                                    1,
                                    1,
                                ),
                        },
                        {
                            id: 'tonnage',
                            label: t('analytics.tonnage'),
                            value:
                                volume &&
                                WeightUnit.format(
                                    format,
                                    volume.tonnageKg,
                                    unitWeight,
                                ),
                        },
                    ]}
                    size={StatStripSize.Large}
                />
            </PanelErrorBoundary>

            <PanelErrorBoundary section={t('analytics.setsPerMuscle')}>
                <ToolPanel title={t('analytics.setsPerMuscleTitle')}>
                    {volume !== undefined &&
                    MUSCLE_VALUES.every(
                        (m) => volume.setsPerMuscle[m] === 0,
                    ) ? (
                        <EmptyState
                            description={t('analytics.emptySetsDescription')}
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

            <PanelErrorBoundary section={t('analytics.frequencyHeatmap')}>
                <ToolPanel title={t('analytics.frequencyHeatmap')}>
                    {heatmap}
                </ToolPanel>
            </PanelErrorBoundary>
        </div>
    );
}

function FrequencyHeatmap({
    data,
    from,
    isLoading,
    to,
    unitWeight,
    weekStart,
}: {
    data: undefined | { date: string; tonnageKg: number }[];
    from: Date;
    isLoading: boolean;
    to: Date;
    unitWeight: UnitWeight;
    weekStart: WeekStart;
}) {
    const { format, t } = useText('lifting');
    const grid = useMemo(() => {
        if (!data) return null;
        const byDate = new Map(data.map((c) => [c.date, c.tonnageKg]));
        const days = eachDayOfInterval({ end: to, start: from });
        const cells = days.map((d) => {
            const date = localIsoDate(d);
            return { date, tonnageKg: byDate.get(date) ?? 0 };
        });
        const max = Math.max(0, ...cells.map((c) => c.tonnageKg));
        const level = (kg: number): number => {
            if (kg <= 0 || max <= 0) return 0;
            const pct = kg / max;
            if (pct < 0.25) return 1;
            if (pct < 0.5) return 2;
            return pct < 0.75 ? 3 : 4;
        };
        const weeks: (null | {
            date: string;
            level: number;
            tonnageKg: number;
        })[][] = [];
        let week: (null | {
            date: string;
            level: number;
            tonnageKg: number;
        })[] = [];
        const first = days[0];
        if (first) {
            const raw = getDay(first);
            const dow = weekStart === 'sun' ? raw : (raw + 6) % 7;
            for (let index = 0; index < dow; index++) week.push(null);
        }
        for (const cell of cells) {
            week.push({ ...cell, level: level(cell.tonnageKg) });
            if (week.length !== 7) {
                continue;
            }

            weeks.push(week);
            week = [];
        }
        if (week.length > 0) {
            while (week.length < 7) week.push(null);
            weeks.push(week);
        }
        return { hasAny: max > 0, weeks };
    }, [data, from, to, weekStart]);

    if (isLoading) {
        return <HeatmapSkeleton />;
    }

    return grid?.hasAny ? (
        <TooltipProvider delayDuration={100}>
            <div className="flex flex-col gap-2">
                <div className="flex items-stretch gap-2">
                    <div className="flex flex-col justify-between py-0.5 type-micro text-muted-foreground">
                        {WEEKDAY_HINTS.map((day) => (
                            <span key={day}>{format.weekday(day)}</span>
                        ))}
                    </div>
                    <div className="flex flex-1 gap-1">
                        {grid.weeks.map((week, wi) => (
                            <div
                                className="flex flex-1 flex-col gap-1"
                                key={wi}
                            >
                                {week.map((cell, di) =>
                                    cell ? (
                                        <Tooltip key={cell.date}>
                                            <TooltipTrigger asChild>
                                                <div
                                                    className={cn(
                                                        'aspect-square rounded-sm',
                                                        HEAT_LEVEL_CLASS[
                                                            cell.level
                                                        ],
                                                    )}
                                                />
                                            </TooltipTrigger>
                                            <TooltipContent
                                                className="text-xs"
                                                side="top"
                                            >
                                                {format.date(cell.date)} ·{' '}
                                                {WeightUnit.format(
                                                    format,
                                                    cell.tonnageKg,
                                                    unitWeight,
                                                )}
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                        <div
                                            className="aspect-square"
                                            key={`pad-${wi}-${di}`}
                                        />
                                    ),
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex items-center justify-end gap-1 type-micro text-muted-foreground">
                    <span>{t('shared.less')}</span>
                    {HEAT_LEVEL_CLASS.map((c, index) => (
                        <span
                            className={cn('size-3 rounded-sm', c)}
                            key={index}
                        />
                    ))}
                    <span>{t('shared.more')}</span>
                </div>
            </div>
        </TooltipProvider>
    ) : (
        <EmptyState
            description={t('analytics.emptyDescription')}
            icon={CalendarRange}
            title={t('analytics.emptyTitle')}
        />
    );
}

function HeatmapSkeleton() {
    return <Skeleton className="h-24 w-full rounded-md" />;
}
