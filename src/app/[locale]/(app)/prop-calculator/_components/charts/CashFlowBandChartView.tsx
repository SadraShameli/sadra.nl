'use client';

import {
    Area,
    ComposedChart,
    Line,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import {
    CHART_REFERENCE_LABEL_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { useText } from '~/lib/i18n/useText';
import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator';
import { type PortfolioTimelineResult } from '~/lib/prop-calculator/portfolioTimeline';

import { ChartEmptyState } from './ChartEmptyState';

interface ChartRow {
    low: number;
    month: number;
    net50: number;
    range: number;
}

interface Properties {
    result: PortfolioTimelineResult;
}

export default function CashFlowBandChartView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        band: {
            color: 'color-mix(in oklab, var(--chart-1) 18%, transparent)',
            label: t('series.netBand'),
        },
        median: { color: 'var(--chart-1)', label: t('series.medianNet') },
    };
    if (result.days.length === 0) {
        return <ChartEmptyState title={t('empty.noData')} />;
    }

    const data = buildChartData(result);

    return (
        <ChartContainer
            className="app-prop-calculator__cash-flow-band-chart"
            config={chartConfig}
            size={ChartSize.Tall}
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
                        value: t('axis.months'),
                    }}
                    tickFormatter={(v: number) =>
                        t('axis.monthTick', { months: format.exact(v) })
                    }
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    tickFormatter={format.compactCurrency}
                />
                <ReferenceLine
                    {...CHART_REFERENCE_LINE_PROPS}
                    label={{
                        ...CHART_REFERENCE_LABEL_PROPS,
                        position: 'insideBottomLeft',
                        value: t('line.breakEven'),
                    }}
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
                    fill="var(--color-median)"
                    fillOpacity={0.18}
                    isAnimationActive={false}
                    legendType="none"
                    stackId="band"
                    stroke="none"
                />
                <Line
                    dataKey="net50"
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

function buildChartData(result: PortfolioTimelineResult): ChartRow[] {
    return result.days.map((day, index) => {
        const low = result.netP10[index] ?? 0;
        const high = result.netP90[index] ?? 0;
        return {
            low,
            month: +(day / TRADING_DAYS_PER_MONTH).toFixed(1),
            net50: result.netP50[index] ?? 0,
            range: Math.max(0, high - low),
        };
    });
}
