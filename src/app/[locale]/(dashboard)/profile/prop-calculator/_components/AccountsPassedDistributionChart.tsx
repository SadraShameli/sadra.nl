'use client';

import { BarChart } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartPeriodAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartBar } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { percentTicks } from '~/components/ui/chart/tick-text';
import {
    type ValueScale,
    valueScaleOf,
} from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';

import { type CountShare, countShares } from './countShares';

interface Properties {
    readonly caption: string;
    readonly distribution: readonly number[];
    readonly hasOpenEnd?: boolean;
    readonly scale?: ValueScale;
    readonly size?: ChartSize;
}

export default function AccountsPassedDistributionChart({
    caption,
    distribution,
    hasOpenEnd = false,
    scale,
    size = ChartSize.Compact,
}: Properties) {
    const { format, t } = useText('propTools');
    const chartConfig: ChartConfig = {
        share: {
            label: t('accountsPassedChart.probability'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
    };
    const data = countShares(distribution, hasOpenEnd);
    const shown =
        scale ??
        valueScaleOf(
            data.map(({ share }) => share),
            { hasZero: true },
        );
    return (
        <ChartContainer
            className="app-prop-calculator__accounts-passed-chart"
            config={chartConfig}
            size={size}
            xAxisLabel={caption}
        >
            <BarChart data={data} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={shown}
                    text={percentTicks(format, shown)}
                />
                <ChartPeriodAxis dataKey="count" />
                <ChartTooltip<CountShare>
                    labelOf={({ count }) => `${caption}: ${count}`}
                    valueText={(value) => format.percent(value)}
                />
                <ChartBar dataKey="share" />
            </BarChart>
        </ChartContainer>
    );
}
