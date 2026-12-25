'use client';

import { ComposedChart } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartNumberAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartBand, ChartLine } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import {
    type ValueScale,
    valueScaleOf,
} from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';
import { type PortfolioTimelineResult } from '~/lib/prop-calculator/portfolioTimeline';

import { ChartEmptyState } from './ChartEmptyState';
import { monthAxisOf, monthOfDay } from './months';

interface ChartRow {
    readonly band: readonly [number, number];
    readonly median: number;
    readonly month: number;
}

interface Properties {
    readonly result: PortfolioTimelineResult;
    readonly scale?: ValueScale;
    readonly size?: ChartSize;
}

export default function CashFlowBandChartView({
    result,
    scale = cashFlowScaleOf([result]),
    size = ChartSize.Tall,
}: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        band: {
            label: t('series.netBand'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Band,
        },
        median: { label: t('series.medianNet'), look: SeriesLook.Solid },
    };
    if (result.days.length === 0) {
        return <ChartEmptyState size={size} title={t('empty.noData')} />;
    }
    const data = result.days.map((day, index): ChartRow => {
        const low = result.netP10[index] ?? 0;
        return {
            band: [low, Math.max(low, result.netP90[index] ?? 0)],
            median: result.netP50[index] ?? 0,
            month: monthOfDay(day),
        };
    });
    return (
        <ChartContainer
            className="app-prop-calculator__cash-flow-band-chart"
            config={chartConfig}
            size={size}
            xAxisLabel={t('axis.months')}
        >
            <ComposedChart data={data} margin={CHART_MARGIN}>
                <ChartValueAxis
                    isZeroLabelAtEnd={(result.netP10.at(-1) ?? 0) > 0}
                    scale={scale}
                    text={currencyTicks(format, scale)}
                    zeroLabel={t('line.breakEven')}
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
                <ChartBand dataKey="band" />
                <ChartLine dataKey="median" />
            </ComposedChart>
        </ChartContainer>
    );
}

export function cashFlowScaleOf(
    results: readonly PortfolioTimelineResult[],
): ValueScale {
    return valueScaleOf(
        results.flatMap(({ netP10, netP90 }) => [...netP10, ...netP90]),
        { hasZero: true },
    );
}
