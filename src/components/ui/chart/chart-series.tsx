'use client';

import { type ReactNode } from 'react';
import {
    type ActiveDotProps,
    Area,
    Bar,
    type DotItemDotProps,
    Line,
} from 'recharts';

import { useChart } from '~/components/ui/chart';

import {
    barPaint,
    CHART_BAND_OPACITY,
    linePaint,
    SeriesDot,
    SeriesLook,
    SeriesShape,
} from './series-look';

const AREA_OPACITY = 0.08;
const MAX_DOTTED_POINTS = 60;
const DOT_RADIUS = 3;
const ACTIVE_DOT_RADIUS = 4;
const MAX_BAR_PX = 48;
const HALO_WIDTH = 3.5;
const BAR_RADIUS: [number, number, number, number] = [3, 3, 0, 0];
const HORIZONTAL_BAR_RADIUS: [number, number, number, number] = [0, 3, 3, 0];

type LineType = 'linear' | 'stepAfter';

interface SeriesProperties {
    readonly axisId?: number | string;
    readonly dataKey: string;
}

export function ChartArea({
    axisId = 0,
    baseValue,
    dataKey,
    hasDots = false,
    type = 'linear',
}: SeriesProperties & {
    readonly baseValue?: number;
    readonly hasDots?: boolean;
    readonly type?: LineType;
}) {
    const look = useLook(dataKey);
    const paint = linePaint(look);
    return (
        <Area
            {...paint}
            activeDot={activeDotOf(look)}
            baseValue={baseValue}
            connectNulls={false}
            dataKey={dataKey}
            dot={hasDots ? dotOf(look) : false}
            fill={paint.stroke}
            fillOpacity={AREA_OPACITY}
            isAnimationActive={false}
            type={type}
            yAxisId={axisId}
        />
    );
}

export function ChartBand({ dataKey }: SeriesProperties) {
    const look = useLook(dataKey);
    return (
        <Area
            activeDot={false}
            dataKey={dataKey}
            fill={linePaint(look).stroke}
            fillOpacity={CHART_BAND_OPACITY}
            isAnimationActive={false}
            stroke="none"
            type="linear"
        />
    );
}

export function ChartBar({
    axisId = 0,
    children,
    dataKey,
    isHorizontal = false,
    isJoined = false,
    isStacked = false,
}: SeriesProperties & {
    readonly children?: ReactNode;
    readonly isHorizontal?: boolean;
    readonly isJoined?: boolean;
    readonly isStacked?: boolean;
}) {
    const { patternPrefix } = useChart();
    const look = useLook(dataKey);
    return (
        <Bar
            {...barPaint(look, patternPrefix)}
            dataKey={dataKey}
            isAnimationActive={false}
            maxBarSize={isJoined ? undefined : MAX_BAR_PX}
            radius={
                isStacked
                    ? 0
                    : isHorizontal
                      ? HORIZONTAL_BAR_RADIUS
                      : BAR_RADIUS
            }
            {...(isHorizontal ? {} : { yAxisId: axisId })}
        >
            {children}
        </Bar>
    );
}

export function ChartLine({
    axisId = 0,
    dataKey,
    hasDots = false,
    hasStroke = true,
    type = 'linear',
}: SeriesProperties & {
    readonly hasDots?: boolean;
    readonly hasStroke?: boolean;
    readonly type?: LineType;
}) {
    const look = useLook(dataKey);
    const { config } = useChart();
    const isOverBars = Object.values(config).some(
        ({ shape }) => shape === SeriesShape.Bar,
    );
    const line = (
        <Line
            {...linePaint(look)}
            {...(hasStroke ? {} : { strokeWidth: 0 })}
            activeDot={activeDotOf(look)}
            connectNulls={false}
            dataKey={dataKey}
            dot={hasDots ? dotOf(look) : false}
            isAnimationActive={false}
            type={type}
            yAxisId={axisId}
        />
    );
    return isOverBars && hasStroke ? (
        <>
            <Line
                activeDot={false}
                connectNulls={false}
                dataKey={dataKey}
                dot={false}
                isAnimationActive={false}
                stroke="var(--surface)"
                strokeWidth={HALO_WIDTH}
                type={type}
                yAxisId={axisId}
            />
            {line}
        </>
    ) : (
        line
    );
}

export function isDotted(pointCount: number): boolean {
    return pointCount <= MAX_DOTTED_POINTS;
}

function activeDotOf(look: SeriesLook) {
    return ({ cx, cy }: ActiveDotProps) => (
        <SeriesDot cx={cx} cy={cy} look={look} r={ACTIVE_DOT_RADIUS} />
    );
}

function dotOf(look: SeriesLook) {
    return ({ cx, cy, index, value }: DotItemDotProps) =>
        value === null || value === undefined ? (
            <g key={index} />
        ) : (
            <SeriesDot cx={cx} cy={cy} key={index} look={look} r={DOT_RADIUS} />
        );
}

function useLook(dataKey: string): SeriesLook {
    return useChart().config[dataKey]?.look ?? SeriesLook.Solid;
}
