'use client';

import { useMemo } from 'react';
import { BarChart, ReferenceLine, XAxis } from 'recharts';

import { type ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import { useLocaleFormat } from '~/lib/i18n/useText';

import {
    CHART_MARGIN,
    CHART_REFERENCE_LABEL_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    ChartNumberAxis,
    ChartValueAxis,
} from './chart-axes';
import { ChartBar } from './chart-series';
import { ChartTooltip } from './chart-tooltip';
import { type RoundBin } from './round-bins';
import { SeriesLook, SeriesShape } from './series-look';
import { type TickText } from './tick-text';
import { type ValueScale, valueScaleOf } from './value-scale';

interface HistogramChartProperties {
    readonly bins: readonly RoundBin[];
    readonly className?: string;
    readonly countLabel: string;
    readonly isDiscrete?: boolean;
    readonly marks?: readonly HistogramMark[];
    readonly maxTicks?: number;
    readonly size?: ChartSize;
    readonly tickTextOf: (scale: ValueScale) => TickText;
    readonly xAxisLabel: string;
}

interface HistogramMark {
    readonly at: number;
    readonly id: string;
    readonly label: string;
}

const BIN_KEY = 'from' satisfies keyof RoundBin;
const COUNT_KEY = 'count' satisfies keyof RoundBin;
const VALUE_AXIS = 'value';
const MARKED_MARGIN = { ...CHART_MARGIN, top: 24 } as const;
const HALF = 0.5;
const DEFAULT_MAX_TICKS = 4;
const RANGE_SEPARATOR = ' – ';

export function HistogramChart({
    bins,
    className,
    countLabel,
    isDiscrete = false,
    marks = [],
    maxTicks = DEFAULT_MAX_TICKS,
    size,
    tickTextOf,
    xAxisLabel,
}: HistogramChartProperties) {
    const format = useLocaleFormat();
    const counts = useMemo(
        () =>
            valueScaleOf(
                bins.map(({ count }) => count),
                { hasZero: true, isWhole: true },
            ),
        [bins],
    );
    const values = useMemo(
        () => binAxisOf(bins, isDiscrete, maxTicks),
        [bins, isDiscrete, maxTicks],
    );
    const config: ChartConfig = {
        [COUNT_KEY]: {
            label: countLabel,
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
    };
    const tickText = tickTextOf(values);
    const binText = ({ from, to }: RoundBin) => {
        const last = isDiscrete ? to - 1 : to;
        return last === from
            ? tickText(from)
            : `${tickText(from)}${RANGE_SEPARATOR}${tickText(last)}`;
    };
    return (
        <ChartContainer
            className={className}
            config={config}
            size={size}
            xAxisLabel={xAxisLabel}
            yAxisLabel={countLabel}
        >
            <BarChart
                barCategoryGap="8%"
                data={bins}
                margin={marks.length > 0 ? MARKED_MARGIN : CHART_MARGIN}
            >
                <ChartValueAxis scale={counts} text={format.count} />
                <XAxis dataKey={BIN_KEY} height={0} hide />
                <ChartNumberAxis
                    axisId={VALUE_AXIS}
                    dataKey={BIN_KEY}
                    scale={values}
                    text={tickText}
                />
                <ChartTooltip<RoundBin>
                    labelOf={(bin) => `${xAxisLabel}: ${binText(bin)}`}
                    valueText={format.count}
                />
                <ChartBar dataKey={COUNT_KEY} isJoined />
                {marks.map(({ at, id, label }) => (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        key={id}
                        label={{
                            ...CHART_REFERENCE_LABEL_PROPS,
                            position: 'top',
                            value: label,
                        }}
                        x={at}
                        xAxisId={VALUE_AXIS}
                    />
                ))}
            </BarChart>
        </ChartContainer>
    );
}

function binAxisOf(
    bins: readonly RoundBin[],
    isDiscrete: boolean,
    maxTicks: number,
): ValueScale {
    const shift = isDiscrete ? HALF : 0;
    const low = (bins[0]?.from ?? 0) - shift;
    const high = (bins.at(-1)?.to ?? 1) - shift;
    const { fractionDigits, ticks } = valueScaleOf([low, high], {
        isWhole: isDiscrete,
        maxSteps: maxTicks,
    });
    return {
        domain: [low, high],
        fractionDigits,
        ticks: ticks.filter((tick) => tick >= low && tick <= high),
    };
}
