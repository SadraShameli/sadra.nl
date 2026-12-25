'use client';

import { LineChart } from 'recharts';

import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartNumberAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartEndLabels, ChartLine } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';
import { type PortfolioTimelineResult } from '~/lib/prop-calculator/portfolioTimeline';

import { ChartEmptyState } from './ChartEmptyState';
import { monthAxisOf, monthOfDay } from './months';

interface ChartRow {
    readonly month: number;
    readonly payout: number;
    readonly spend: number;
}

interface Properties {
    readonly result: PortfolioTimelineResult;
}

const SERIES_KEYS = ['payout', 'spend'] as const satisfies (keyof ChartRow)[];

export default function CashFlowPaybackChartView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        payout: {
            label: t('series.cumulativePayout'),
            look: SeriesLook.Solid,
        },
        spend: { label: t('series.cumulativeSpend'), look: SeriesLook.Dashed },
    };
    if (result.days.length === 0) {
        return <ChartEmptyState title={t('empty.noData')} />;
    }
    const data = result.days.map((day, index): ChartRow => ({
        month: monthOfDay(day),
        payout: result.payoutP50[index] ?? 0,
        spend: result.spendP50[index] ?? 0,
    }));
    const scale = valueScaleOf(
        data.flatMap(({ payout, spend }) => [payout, spend]),
        { hasZero: true },
    );
    return (
        <ChartContainer
            className="app-prop-calculator__cash-flow-payback-chart"
            config={chartConfig}
            xAxisLabel={t('axis.months')}
        >
            <LineChart data={data} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={currencyTicks(format, scale)}
                />
                <ChartNumberAxis
                    dataKey="month"
                    scale={monthAxisOf(data.map(({ month }) => month))}
                    text={format.count}
                />
                <ChartTooltip<ChartRow>
                    labelOf={({ month }) =>
                        t('axis.monthAt', { month: format.number(month, 1) })
                    }
                    valueText={(value) => format.currency(value)}
                />
                {SERIES_KEYS.map((key) => (
                    <ChartLine dataKey={key} key={key} />
                ))}
                <ChartEndLabels keys={SERIES_KEYS} rows={data} />
            </LineChart>
        </ChartContainer>
    );
}
