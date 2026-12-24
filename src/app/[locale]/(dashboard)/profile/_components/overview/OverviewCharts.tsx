'use client';

import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    BarStack,
    CartesianGrid,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';

import {
    CHART_BAR_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '~/components/ui/chart';
import { type PeriodSummary } from '~/lib/dashboard';
import { useText } from '~/lib/i18n/useText';

import { OverviewMeasure } from './OverviewMeasure';

const CHART_CLASS = 'h-56 border-0 bg-transparent bg-none p-0 lg:h-56';
const CHART_MARGIN = { bottom: 0, left: 0, right: 0, top: 8 } as const;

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

function PlanFollowedChart({
    bars,
}: {
    readonly bars: PeriodSummary['adherence'];
}) {
    const { format, t } = useText('profile.overview.chart');
    const config: ChartConfig = {
        deviated: { color: 'var(--line-camel)', label: t('deviated') },
        followed: { color: 'var(--camel)', label: t('followed') },
    };
    return (
        <ChartContainer className={CHART_CLASS} config={config}>
            <BarChart
                data={bars.map(({ date, followed, total }) => ({
                    deviated: total - followed,
                    followed,
                    label: format.dayMonth(date),
                }))}
                margin={CHART_MARGIN}
            >
                <CartesianGrid vertical={false} />
                <XAxis {...CHART_X_AXIS_PROPS} dataKey="label" />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    allowDecimals={false}
                    orientation="right"
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <BarStack radius={3}>
                    <Bar
                        {...CHART_BAR_PROPS}
                        dataKey="followed"
                        fill="var(--color-followed)"
                        radius={0}
                    />
                    <Bar
                        {...CHART_BAR_PROPS}
                        dataKey="deviated"
                        fill="var(--color-deviated)"
                        radius={0}
                    />
                </BarStack>
            </BarChart>
        </ChartContainer>
    );
}

function ResultChart({ days }: { readonly days: PeriodSummary['resultDays'] }) {
    const { format, t } = useText('profile.overview.chart');
    const config: ChartConfig = {
        totalR: { color: 'var(--camel)', label: t('measures.result') },
    };
    return (
        <ChartContainer className={CHART_CLASS} config={config}>
            <AreaChart
                data={days.map(({ date, totalR }) => ({
                    label: format.dayMonth(date),
                    totalR,
                }))}
                margin={CHART_MARGIN}
            >
                <CartesianGrid vertical={false} />
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="label"
                    interval="preserveStartEnd"
                    minTickGap={48}
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    orientation="right"
                    tickFormatter={(value: number) => format.r(value, 0)}
                />
                <ChartTooltip
                    content={
                        <ChartTooltipContent
                            formatter={(value) => format.r(Number(value), 1)}
                        />
                    }
                />
                <ReferenceLine {...CHART_REFERENCE_LINE_PROPS} y={0} />
                <Area
                    dataKey="totalR"
                    dot={days.length === 1}
                    fill="var(--color-totalR)"
                    fillOpacity={0.08}
                    isAnimationActive={false}
                    stroke="var(--color-totalR)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="linear"
                />
            </AreaChart>
        </ChartContainer>
    );
}

function WorkoutsChart({ bars }: { readonly bars: PeriodSummary['workouts'] }) {
    const { format, t } = useText('profile.overview.chart');
    const config: ChartConfig = {
        workouts: { color: 'var(--camel)', label: t('measures.workouts') },
    };
    return (
        <ChartContainer className={CHART_CLASS} config={config}>
            <BarChart
                data={bars.map(({ date, workouts }) => ({
                    label: format.dayMonth(date),
                    workouts,
                }))}
                margin={CHART_MARGIN}
            >
                <CartesianGrid vertical={false} />
                <XAxis {...CHART_X_AXIS_PROPS} dataKey="label" />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    allowDecimals={false}
                    orientation="right"
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                    {...CHART_BAR_PROPS}
                    dataKey="workouts"
                    fill="var(--color-workouts)"
                />
            </BarChart>
        </ChartContainer>
    );
}
