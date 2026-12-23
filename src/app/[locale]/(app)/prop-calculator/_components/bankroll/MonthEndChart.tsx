'use client';

import { Area, ComposedChart, Line, XAxis, YAxis } from 'recharts';

import type { ProjectionMonthEnd } from '~/lib/prop-calculator/economics';

import {
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { formatCompactCurrency } from '~/lib/format';

const monthEndChartConfig: ChartConfig = {
    band: {
        color: 'color-mix(in oklab, var(--chart-1) 18%, transparent)',
        label: 'P10 to P90',
    },
    median: { color: 'var(--chart-1)', label: 'Median bankroll' },
};

export default function MonthEndChart({
    monthEnds,
}: {
    monthEnds: readonly ProjectionMonthEnd[];
}) {
    const data = monthEnds.map((row) => ({
        low: row.cashP10,
        median: row.cashP50,
        month: row.month,
        range: row.cashP90 - row.cashP10,
    }));
    return (
        <ChartContainer
            className="app-prop-calculator__bankroll-month-end-chart"
            config={monthEndChartConfig}
        >
            <ComposedChart
                data={data}
                margin={{ bottom: 28, left: 0, right: 12, top: 10 }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="month"
                    label={{
                        fontSize: 11,
                        offset: 12,
                        position: 'bottom',
                        value: 'Months',
                    }}
                    tickFormatter={(value: number) => `${String(value)}mo`}
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    tickFormatter={(value: number) =>
                        formatCompactCurrency(value)
                    }
                />
                <Area
                    dataKey="low"
                    fill="transparent"
                    isAnimationActive={false}
                    legendType="none"
                    stackId="band"
                    stroke="none"
                />
                <Area
                    dataKey="range"
                    fill="var(--color-median)"
                    fillOpacity={0.18}
                    isAnimationActive={false}
                    legendType="none"
                    stackId="band"
                    stroke="none"
                />
                <Line
                    dataKey="median"
                    dot={false}
                    isAnimationActive={false}
                    stroke="var(--color-median)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
            </ComposedChart>
        </ChartContainer>
    );
}
