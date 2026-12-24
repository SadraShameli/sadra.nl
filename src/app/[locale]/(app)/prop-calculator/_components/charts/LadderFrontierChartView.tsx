'use client';

import { Line, LineChart, XAxis, YAxis } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import {
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { useText } from '~/lib/i18n/useText';
import { type LadderScore } from '~/lib/prop-calculator';

import { ChartEmptyState } from './ChartEmptyState';

interface Properties {
    frontier: readonly LadderScore[];
}

export default function LadderFrontierChartView({ frontier }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        frontier: { color: 'var(--chart-1)', label: t('series.frontier') },
    };
    const data = frontier.map((score) => ({
        cost: +score.costPerFunded.toFixed(0),
        days: +score.expectedDaysToFunded.toFixed(1),
        label: score.ladder.join(' / '),
    }));

    return data.length === 0 ? (
        <ChartEmptyState title={t('empty.noFrontier')} />
    ) : (
        <ChartContainer
            className="app-prop-calculator__ladder-frontier"
            config={chartConfig}
            size={ChartSize.Compact}
        >
            <LineChart accessibilityLayer data={data}>
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="days"
                    label={{
                        offset: -4,
                        position: 'insideBottom',
                        value: t('axis.daysToFunded'),
                    }}
                    tickFormatter={(value: number) => format.exact(value)}
                    type="number"
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    tickFormatter={(value: number) => format.currency(value)}
                />
                <Line
                    dataKey="cost"
                    dot={{ r: 3 }}
                    stroke="var(--color-frontier)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="stepAfter"
                />
            </LineChart>
        </ChartContainer>
    );
}
