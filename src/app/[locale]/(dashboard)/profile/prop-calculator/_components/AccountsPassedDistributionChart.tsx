'use client';

import { BarChart, ReferenceLine } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    CHART_REFERENCE_LABEL_PROPS,
    CHART_REFERENCE_LINE_PROPS,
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
    readonly caption?: string;
    readonly distribution: readonly number[];
    readonly halfThreshold?: boolean;
    readonly hasOpenEnd?: boolean;
    readonly scale?: ValueScale;
}

const MARKED_MARGIN = { ...CHART_MARGIN, top: 24 } as const;

export default function AccountsPassedDistributionChart({
    caption,
    distribution,
    halfThreshold = true,
    hasOpenEnd = false,
    scale,
}: Properties) {
    const { format, t } = useText('propTools');
    const name = caption ?? t('accountsPassedChart.caption');
    const chartConfig: ChartConfig = {
        share: {
            label: t('accountsPassedChart.probability'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
    };
    const largest = Math.max(0, distribution.length - 1);
    const half = Math.ceil(largest / 2);
    const isMarked = halfThreshold && half > 0;
    const data = countShares(distribution, {
        hasOpenEnd,
        isTrimmed: !halfThreshold,
    });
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
            size={ChartSize.Compact}
            xAxisLabel={name}
        >
            <BarChart
                data={data}
                margin={isMarked ? MARKED_MARGIN : CHART_MARGIN}
            >
                <ChartValueAxis
                    scale={shown}
                    text={percentTicks(format, shown)}
                />
                <ChartPeriodAxis dataKey="count" />
                <ChartTooltip<CountShare>
                    labelOf={({ count }) => `${name}: ${count}`}
                    valueText={(value) => format.percent(value)}
                />
                <ChartBar dataKey="share" />
                {isMarked && (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        label={{
                            ...CHART_REFERENCE_LABEL_PROPS,
                            position: 'top',
                            value: t('accountsPassedChart.half'),
                        }}
                        position="start"
                        x={String(half)}
                    />
                )}
            </BarChart>
        </ChartContainer>
    );
}
