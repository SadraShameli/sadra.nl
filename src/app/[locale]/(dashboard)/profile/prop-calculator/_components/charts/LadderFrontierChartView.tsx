'use client';

import { LineChart } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartNumberAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartLine } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { numberAxisOf, valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';
import { type LadderScore } from '~/lib/prop-calculator';

import { ChartEmptyState } from './ChartEmptyState';

interface ChartRow {
    readonly cost: number;
    readonly days: number;
    readonly label: string;
}

interface Properties {
    readonly frontier: readonly LadderScore[];
}

export default function LadderFrontierChartView({ frontier }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        cost: { label: t('axis.costPerFunded'), look: SeriesLook.Solid },
    };
    const data = frontier.map((score): ChartRow => ({
        cost: score.costPerFunded,
        days: score.expectedDaysToFunded,
        label: score.ladder.join(' / '),
    }));
    if (data.length === 0) {
        return (
            <ChartEmptyState
                size={ChartSize.Compact}
                title={t('empty.noFrontier')}
            />
        );
    }
    const scale = valueScaleOf(data.map(({ cost }) => cost));
    return (
        <ChartContainer
            className="app-prop-calculator__ladder-frontier"
            config={chartConfig}
            size={ChartSize.Compact}
            xAxisLabel={t('axis.daysToFunded')}
            yAxisLabel={t('axis.costPerFunded')}
        >
            <LineChart data={data} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={currencyTicks(format, scale)}
                />
                <ChartNumberAxis
                    dataKey="days"
                    scale={numberAxisOf(data.map(({ days }) => days))}
                    text={format.exact}
                />
                <ChartTooltip<ChartRow>
                    labelOf={({ label }) => label}
                    notesOf={({ days }) => [
                        {
                            label: t('axis.daysToFunded'),
                            value: format.number(days, 1),
                        },
                    ]}
                    valueText={(value) => format.currency(value)}
                />
                <ChartLine dataKey="cost" hasDots type="stepAfter" />
            </LineChart>
        </ChartContainer>
    );
}
