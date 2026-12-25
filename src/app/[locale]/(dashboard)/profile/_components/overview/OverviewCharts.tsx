'use client';

import { type ReactNode, useMemo } from 'react';
import { BarChart, BarStack } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartPeriodAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartBar } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { rTicks } from '~/components/ui/chart/tick-text';
import TimeLineChart from '~/components/ui/chart/time-line-chart';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
import { type PeriodSummary } from '~/lib/dashboard';
import { useText } from '~/lib/i18n/useText';

import { OverviewMeasure } from './OverviewMeasure';

interface PeriodRow {
    readonly label: string;
}

export function OverviewChart({
    measure,
    summary,
}: {
    readonly measure: OverviewMeasure;
    readonly summary: PeriodSummary;
}) {
    switch (measure) {
        case OverviewMeasure.PlanFollowed: {
            return <PlanFollowedChart bars={summary.adherence} />;
        }
        case OverviewMeasure.Result: {
            return <ResultChart days={summary.resultDays} />;
        }
        case OverviewMeasure.Workouts: {
            return <WorkoutsChart bars={summary.workouts} />;
        }
    }
}

function PeriodBarChart({
    children,
    config,
    rows,
    totals,
}: {
    readonly children: ReactNode;
    readonly config: ChartConfig;
    readonly rows: readonly PeriodRow[];
    readonly totals: readonly number[];
}) {
    const { format } = useText('profile.overview.chart');
    const scale = valueScaleOf(totals, { hasZero: true, isWhole: true });
    return (
        <ChartContainer config={config} size={ChartSize.Compact}>
            <BarChart data={rows} margin={CHART_MARGIN}>
                <ChartValueAxis scale={scale} text={format.count} />
                <ChartPeriodAxis dataKey="label" />
                <ChartTooltip<PeriodRow>
                    labelOf={({ label }) => label}
                    valueText={format.count}
                />
                {children}
            </BarChart>
        </ChartContainer>
    );
}

function PlanFollowedChart({
    bars,
}: {
    readonly bars: PeriodSummary['adherence'];
}) {
    const { format, t } = useText('profile.overview.chart');
    return (
        <PeriodBarChart
            config={{
                deviated: {
                    label: t('deviated'),
                    look: SeriesLook.Striped,
                    shape: SeriesShape.Bar,
                },
                followed: {
                    label: t('followed'),
                    look: SeriesLook.Solid,
                    shape: SeriesShape.Bar,
                },
            }}
            rows={bars.map(({ date, followed, total }) => ({
                deviated: total - followed,
                followed,
                label: format.dayMonth(date),
            }))}
            totals={bars.map(({ total }) => total)}
        >
            <BarStack radius={3}>
                <ChartBar dataKey="followed" isStacked />
                <ChartBar dataKey="deviated" isStacked />
            </BarStack>
        </PeriodBarChart>
    );
}

function ResultChart({ days }: { readonly days: PeriodSummary['resultDays'] }) {
    const { format, t } = useText('profile.overview.chart');
    const points = useMemo(
        () =>
            days.map(({ date, totalR }) => ({
                at: date.getTime(),
                value: totalR,
            })),
        [days],
    );
    return (
        <TimeLineChart
            hasZero
            label={t('measures.result')}
            points={points}
            size={ChartSize.Compact}
            tickTextOf={(scale) => rTicks(format, scale)}
            valueText={(value) => format.r(value, 1)}
        />
    );
}

function WorkoutsChart({ bars }: { readonly bars: PeriodSummary['workouts'] }) {
    const { format, t } = useText('profile.overview.chart');
    return (
        <PeriodBarChart
            config={{
                workouts: {
                    label: t('measures.workouts'),
                    look: SeriesLook.Solid,
                    shape: SeriesShape.Bar,
                },
            }}
            rows={bars.map(({ date, workouts }) => ({
                label: format.dayMonth(date),
                workouts,
            }))}
            totals={bars.map(({ workouts }) => workouts)}
        >
            <ChartBar dataKey="workouts" />
        </PeriodBarChart>
    );
}
