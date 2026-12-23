'use client';

import { Line, LineChart, XAxis, YAxis } from 'recharts';

import {
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
} from '~/components/ui/chart';
import { useText } from '~/lib/i18n/useText';
import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator';
import { type PortfolioTimelineResult } from '~/lib/prop-calculator/portfolioTimeline';

import { ChartEmptyState } from './ChartEmptyState';

interface ChartRow {
    month: number;
    payout: number;
    spend: number;
}

interface Properties {
    result: PortfolioTimelineResult;
}

export default function CashFlowPaybackChartView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        payout: {
            color: 'var(--chart-1)',
            label: t('series.cumulativePayout'),
        },
        spend: { color: 'var(--chart-2)', label: t('series.cumulativeSpend') },
    };
    if (result.days.length === 0) {
        return <ChartEmptyState title={t('empty.noData')} />;
    }

    const data: ChartRow[] = result.days.map((day, index) => ({
        month: +(day / TRADING_DAYS_PER_MONTH).toFixed(1),
        payout: result.payoutP50[index] ?? 0,
        spend: result.spendP50[index] ?? 0,
    }));

    return (
        <ChartContainer
            className="app-prop-calculator__cash-flow-payback-chart"
            config={chartConfig}
        >
            <LineChart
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
                <ChartLegend
                    content={<ChartLegendContent className="pt-0 pb-2" />}
                    position="top"
                />
                <Line
                    dataKey="spend"
                    dot={false}
                    isAnimationActive={false}
                    stroke="var(--color-spend)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
                <Line
                    dataKey="payout"
                    dot={false}
                    isAnimationActive={false}
                    stroke="var(--color-payout)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
            </LineChart>
        </ChartContainer>
    );
}
