'use client';

import { useMemo } from 'react';
import { Line, LineChart, ReferenceLine } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    CHART_REFERENCE_LABEL_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    ChartNumberAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartLine } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { linePaint, SeriesLook } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { numberAxisOf, valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';

import { ChartEmptyState } from './ChartEmptyState';
import { type SampledPathRow, sampledPathRows } from './sampledPaths';

interface SampledPathsChartProperties {
    readonly className: string;
    readonly curves: readonly (readonly number[])[];
    readonly evalEndDay: null | number;
    readonly hasZero?: boolean;
    readonly limits: readonly { readonly label: string; readonly y: number }[];
    readonly medianLabel: string;
    readonly sampleLabel: string;
}

const MAX_DAY_STEPS = 8;
const SAMPLE_OPACITY = 0.45;

export function SampledPathsChart({
    className,
    curves,
    evalEndDay,
    hasZero,
    limits,
    medianLabel,
    sampleLabel,
}: SampledPathsChartProperties) {
    const { format, t } = useText('propToolPages.chart');
    const rows = useMemo(() => sampledPathRows(curves), [curves]);
    const scale = useMemo(
        () =>
            valueScaleOf([...curves.flat(), ...limits.map(({ y }) => y)], {
                hasZero,
            }),
        [curves, hasZero, limits],
    );
    if (rows.length === 0) {
        return (
            <ChartEmptyState size={ChartSize.Tall} title={t('empty.noData')} />
        );
    }
    const config: ChartConfig = {
        median: { label: medianLabel, look: SeriesLook.Solid },
        sample: { label: sampleLabel, look: SeriesLook.Soft },
    };
    return (
        <ChartContainer
            className={className}
            config={config}
            size={ChartSize.Tall}
            xAxisLabel={t('axis.tradingDay')}
        >
            <LineChart data={rows} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={currencyTicks(format, scale)}
                />
                <ChartNumberAxis
                    dataKey="day"
                    scale={numberAxisOf(
                        rows.map(({ day }) => day),
                        { isWhole: true, maxSteps: MAX_DAY_STEPS },
                    )}
                    text={format.count}
                />
                <ChartTooltip<SampledPathRow>
                    labelOf={({ day }) =>
                        `${t('axis.tradingDay')} ${format.count(day)}`
                    }
                    valueText={(value) => format.currency(value)}
                />
                {curves.map((_, index) => (
                    <Line
                        {...linePaint(SeriesLook.Soft)}
                        activeDot={false}
                        dataKey={`p${String(index)}`}
                        dot={false}
                        isAnimationActive={false}
                        key={index}
                        strokeOpacity={SAMPLE_OPACITY}
                        strokeWidth={1}
                        type="linear"
                    />
                ))}
                {limits.map(({ label, y }) => (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        key={label}
                        label={{
                            ...CHART_REFERENCE_LABEL_PROPS,
                            position: 'insideBottomLeft',
                            value: label,
                        }}
                        y={y}
                    />
                ))}
                {evalEndDay !== null && (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        label={{
                            ...CHART_REFERENCE_LABEL_PROPS,
                            position: 'insideTopLeft',
                            value: t('line.evalEnd'),
                        }}
                        x={evalEndDay}
                    />
                )}
                <ChartLine dataKey="median" />
            </LineChart>
        </ChartContainer>
    );
}
