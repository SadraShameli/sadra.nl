'use client';

import {
    Area,
    ComposedChart,
    Line,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';

import type { SpendPayoutCurveRow } from '~/app/[locale]/(app)/prop-calculator/_workers/toolsWorkerMessages';

import {
    CHART_REFERENCE_LINE_PROPS,
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
} from '~/components/ui/chart';
import { formatCompactCurrency } from '~/lib/format';

const chartConfig: ChartConfig = {
    band: {
        color: 'color-mix(in oklab, var(--chart-1) 18%, transparent)',
        label: 'Net P10 to P90',
    },
    expectedNet: { color: 'var(--chart-1)', label: 'Expected net' },
    expectedPayouts: { color: 'var(--chart-2)', label: 'Expected payouts' },
    expectedSpend: { color: 'var(--chart-3)', label: 'Expected spend' },
};

export default function CurveChart({
    rows,
}: {
    rows: readonly SpendPayoutCurveRow[];
}) {
    const data = rows.flatMap((row) =>
        row.figures === null
            ? []
            : {
                  budget: row.budget,
                  expectedNet: row.figures.expectedNet,
                  expectedPayouts: row.figures.expectedPayouts,
                  expectedSpend: row.figures.expectedSpend,
                  low: row.figures.netP10,
                  range: row.figures.netP90 - row.figures.netP10,
              },
    );
    if (data.length === 0) return null;
    return (
        <ChartContainer
            className="app-prop-calculator__bankroll-spend-payout-chart"
            config={chartConfig}
        >
            <ComposedChart
                data={data}
                margin={{ bottom: 28, left: 0, right: 12, top: 10 }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="budget"
                    label={{
                        fontSize: 11,
                        offset: 12,
                        position: 'bottom',
                        value: 'Budget',
                    }}
                    tickFormatter={(value: number) =>
                        formatCompactCurrency(value)
                    }
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    tickFormatter={(value: number) =>
                        formatCompactCurrency(value)
                    }
                />
                <ChartLegend
                    content={<ChartLegendContent className="pt-0 pb-2" />}
                    position="top"
                />
                <ReferenceLine
                    {...CHART_REFERENCE_LINE_PROPS}
                    stroke="var(--muted-foreground)"
                    y={0}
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
                    fill="var(--color-expectedNet)"
                    fillOpacity={0.18}
                    isAnimationActive={false}
                    legendType="none"
                    stackId="band"
                    stroke="none"
                />
                <Line
                    dataKey="expectedSpend"
                    dot
                    isAnimationActive={false}
                    stroke="var(--color-expectedSpend)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
                <Line
                    dataKey="expectedPayouts"
                    dot
                    isAnimationActive={false}
                    stroke="var(--color-expectedPayouts)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
                <Line
                    dataKey="expectedNet"
                    dot
                    isAnimationActive={false}
                    stroke="var(--color-expectedNet)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
            </ComposedChart>
        </ChartContainer>
    );
}
