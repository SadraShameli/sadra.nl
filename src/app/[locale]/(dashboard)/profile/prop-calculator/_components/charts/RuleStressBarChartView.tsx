'use client';

import { BarChart } from 'recharts';

import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    ChartHorizontalAxes,
    HORIZONTAL_CHART_MARGIN,
} from '~/components/ui/chart/chart-axes';
import { ChartBar } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';

import { ChartEmptyState } from './ChartEmptyState';

export interface RuleStressBarDatum {
    difference: number;
    label: string;
}

interface Properties {
    rows: RuleStressBarDatum[];
}

const NAME_WIDTH = 128;

export default function RuleStressBarChartView({ rows }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        difference: {
            label: t('axis.netDifference'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
    };
    if (rows.length === 0) {
        return <ChartEmptyState title={t('empty.noData')} />;
    }
    const scale = valueScaleOf(
        rows.map(({ difference }) => difference),
        { hasZero: true },
    );
    return (
        <ChartContainer
            className="app-prop-calculator__rule-stress-bar-chart"
            config={chartConfig}
            xAxisLabel={t('axis.netDifference')}
        >
            <BarChart
                data={rows}
                layout="vertical"
                margin={HORIZONTAL_CHART_MARGIN}
            >
                <ChartHorizontalAxes
                    nameKey="label"
                    nameWidth={NAME_WIDTH}
                    scale={scale}
                    text={currencyTicks(format, scale)}
                />
                <ChartTooltip<RuleStressBarDatum>
                    labelOf={({ label }) => label}
                    valueText={(value) => format.signedCurrency(value)}
                />
                <ChartBar dataKey="difference" isHorizontal />
            </BarChart>
        </ChartContainer>
    );
}
