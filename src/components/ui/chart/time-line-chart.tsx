'use client';

import { type ComponentProps, useMemo } from 'react';
import { ComposedChart, ReferenceLine } from 'recharts';

import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import { useLocaleFormat } from '~/lib/i18n/useText';

import {
    CHART_MARGIN,
    CHART_REFERENCE_LINE_PROPS,
    ChartTimeAxis,
    ChartValueAxis,
} from './chart-axes';
import { ChartArea, ChartLine, isDotted } from './chart-series';
import { ChartTooltip } from './chart-tooltip';
import { SeriesLook } from './series-look';
import { timeAxisOf } from './time-axis';
import { type ValueScale, valueScaleOf } from './value-scale';

interface TimeLineChartProperties extends Pick<
    ComponentProps<typeof ChartContainer>,
    'aria-label' | 'className' | 'role' | 'size'
> {
    readonly hasZero?: boolean;
    readonly label: string;
    readonly limitLabel?: string;
    readonly marks?: {
        readonly label: string;
        readonly times: readonly number[];
    };
    readonly minStep?: number;
    readonly points: readonly TimePoint[];
    readonly tickTextOf: (scale: ValueScale) => (value: number) => string;
    readonly timeText?: (at: Date) => string;
    readonly valueText: (value: number) => string;
}

interface TimePoint {
    readonly at: number;
    readonly limit?: null | number;
    readonly value: number;
}

const TIME_KEY = 'at' satisfies keyof TimePoint;
const VALUE_KEY = 'value' satisfies keyof TimePoint;
const LIMIT_KEY = 'limit' satisfies keyof TimePoint;
const MARK_KEY = 'mark';

export default function TimeLineChart({
    hasZero = false,
    label,
    limitLabel,
    marks,
    minStep,
    points,
    tickTextOf,
    timeText,
    valueText,
    ...container
}: TimeLineChartProperties) {
    const format = useLocaleFormat();
    const axis = useMemo(
        () =>
            timeAxisOf(
                format,
                points.map(({ at }) => at),
            ),
        [format, points],
    );
    const scale = useMemo(
        () =>
            valueScaleOf(
                points.flatMap(({ limit, value }) =>
                    limit == null ? [value] : [value, limit],
                ),
                { hasZero, minStep },
            ),
        [hasZero, minStep, points],
    );
    if (axis === null) return null;
    const [start, end] = axis.domain;
    const markTimes = [...new Set(marks?.times)].filter(
        (at) => at >= start && at <= end,
    );
    const config: ChartConfig = {
        [VALUE_KEY]: { label, look: SeriesLook.Solid },
        ...(limitLabel !== undefined && {
            [LIMIT_KEY]: { label: limitLabel, look: SeriesLook.Dashed },
        }),
        ...(marks !== undefined &&
            markTimes.length > 0 && {
                [MARK_KEY]: { label: marks.label, look: SeriesLook.Dotted },
            }),
    };
    return (
        <ChartContainer {...container} config={config}>
            <ComposedChart data={points} margin={CHART_MARGIN}>
                <ChartValueAxis scale={scale} text={tickTextOf(scale)} />
                <ChartTimeAxis axis={axis} dataKey={TIME_KEY} />
                <ChartTooltip<TimePoint>
                    labelOf={({ at }) =>
                        (timeText ?? format.date)(new Date(at))
                    }
                    valueText={valueText}
                />
                {markTimes.map((at) => (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        key={at}
                        strokeDasharray="2 3"
                        x={at}
                    />
                ))}
                <ChartArea
                    dataKey={VALUE_KEY}
                    hasDots={isDotted(points.length)}
                />
                {limitLabel !== undefined && <ChartLine dataKey={LIMIT_KEY} />}
            </ComposedChart>
        </ChartContainer>
    );
}
