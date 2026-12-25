'use client';

import {
    CartesianGrid,
    ReferenceLine,
    useChartWidth,
    usePlotArea,
    XAxis,
    type XAxisTickContentProps,
    YAxis,
} from 'recharts';

import { type TickText } from './tick-text';
import { type TimeAxis } from './time-axis';
import { type ValueScale } from './value-scale';

export const CHART_MARGIN = { bottom: 0, left: 0, right: 0, top: 8 } as const;

export const HORIZONTAL_CHART_MARGIN = { ...CHART_MARGIN, right: 28 } as const;

export const CHART_REFERENCE_LINE_PROPS = {
    stroke: 'var(--ink-muted)',
    strokeDasharray: '4 4',
} as const;

export const CHART_REFERENCE_LABEL_PROPS = {
    fill: 'var(--ink-muted)',
    fontSize: 12,
    paintOrder: 'stroke',
    stroke: 'var(--surface)',
    strokeWidth: 4,
} as const;

const AXIS_PROPS = { axisLine: false, tickLine: false } as const;
const X_AXIS_PROPS = { ...AXIS_PROPS, tickMargin: 10 } as const;
const FONT_SIZE = 12;
const LINE_HEIGHT = 16;
const TICK_GAP = 8;
const LETTER_WIDTH = 7;
const EDGE_NAME_ROOM = 1.5;
const FEWEST_EVEN_PERIODS = 4;
const EDGE_PERIODS = 3;

export const NAME_BREAK = '\n';

interface AxisIdentity {
    readonly axisId?: number | string;
}

export function ChartHorizontalAxes({
    nameKey,
    nameWidth,
    scale,
    text,
}: {
    readonly nameKey: string;
    readonly nameWidth: number;
    readonly scale: ValueScale;
    readonly text: TickText;
}) {
    const plot = usePlotArea();
    const [low, high] = scale.domain;
    const ticks = thinned(scale.ticks, text, plot?.width);
    return (
        <>
            <CartesianGrid horizontal={false} verticalValues={ticks} />
            <XAxis
                {...X_AXIS_PROPS}
                domain={[low, high]}
                interval={0}
                tickFormatter={text}
                ticks={ticks}
                type="number"
            />
            <YAxis
                {...AXIS_PROPS}
                dataKey={nameKey}
                interval={0}
                type="category"
                width={nameWidth}
            />
            {low < 0 && high > 0 && (
                <ReferenceLine stroke="var(--ink-muted)" x={0} />
            )}
        </>
    );
}

export function ChartNameAxis({
    dataKey,
    names,
}: {
    readonly dataKey: string;
    readonly names: readonly string[];
}) {
    const plot = usePlotArea();
    const lines =
        plot === undefined
            ? 1
            : Math.max(
                  1,
                  ...names.map(
                      (name) =>
                          nameLinesOf(
                              name,
                              nameWidthOf(plot.width, names.length),
                          ).length,
                  ),
              );
    return (
        <XAxis
            {...X_AXIS_PROPS}
            dataKey={dataKey}
            height={lines * LINE_HEIGHT + 2 * TICK_GAP}
            interval={0}
            tick={nameTick}
        />
    );
}

export function ChartNumberAxis({
    axisId = 0,
    dataKey,
    scale,
    text,
}: AxisIdentity & {
    readonly dataKey: string;
    readonly scale: ValueScale;
    readonly text: TickText;
}) {
    const plot = usePlotArea();
    return (
        <XAxis
            {...X_AXIS_PROPS}
            dataKey={dataKey}
            domain={[...scale.domain]}
            interval={0}
            tick={edgeTick}
            tickFormatter={text}
            ticks={thinned(scale.ticks, text, plot?.width)}
            type="number"
            xAxisId={axisId}
        />
    );
}

export function ChartPeriodAxis({
    dataKey,
    names,
    text,
}: {
    readonly dataKey: string;
    readonly names?: readonly string[];
    readonly text?: (value: string) => string;
}) {
    const plot = usePlotArea();
    if (names !== undefined)
        return (
            <XAxis
                {...X_AXIS_PROPS}
                dataKey={dataKey}
                interval={0}
                tick={edgeTick}
                tickFormatter={text}
                ticks={periodTicksOf(names, plot?.width, text)}
            />
        );
    return (
        <XAxis
            {...X_AXIS_PROPS}
            dataKey={dataKey}
            interval="equidistantPreserveStart"
            minTickGap={16}
            tickFormatter={text}
        />
    );
}

export function ChartTimeAxis({
    axis,
    dataKey,
}: {
    readonly axis: TimeAxis;
    readonly dataKey: string;
}) {
    return (
        <XAxis
            {...X_AXIS_PROPS}
            dataKey={dataKey}
            domain={[...axis.domain]}
            interval={0}
            scale="time"
            tick={edgeTick}
            tickFormatter={axis.format}
            ticks={[...axis.ticks]}
            type="number"
        />
    );
}

export function ChartValueAxis({
    axisId = 0,
    hasGrid = true,
    isZeroLabelAtEnd = false,
    scale,
    text,
    zeroLabel,
}: AxisIdentity & {
    readonly hasGrid?: boolean;
    readonly isZeroLabelAtEnd?: boolean;
    readonly scale: ValueScale;
    readonly text: TickText;
    readonly zeroLabel?: string;
}) {
    const [low, high] = scale.domain;
    return (
        <>
            {hasGrid && (
                <CartesianGrid
                    horizontalValues={[...scale.ticks]}
                    vertical={false}
                    yAxisId={axisId}
                />
            )}
            <YAxis
                {...AXIS_PROPS}
                domain={[low, high]}
                interval={0}
                orientation="right"
                tickFormatter={text}
                ticks={[...scale.ticks]}
                width="auto"
                yAxisId={axisId}
            />
            {hasGrid && low < 0 && high > 0 && (
                <ReferenceLine
                    label={
                        zeroLabel === undefined
                            ? undefined
                            : {
                                  ...CHART_REFERENCE_LABEL_PROPS,
                                  position: isZeroLabelAtEnd
                                      ? 'insideBottomRight'
                                      : 'insideBottomLeft',
                                  value: zeroLabel,
                              }
                    }
                    stroke="var(--ink-muted)"
                    y={0}
                    yAxisId={axisId}
                />
            )}
        </>
    );
}

export function periodTicksOf(
    names: readonly string[],
    width = Infinity,
    text: (name: string) => string = (name) => name,
): string[] {
    const widest = Math.max(1, ...names.map((name) => textWidthOf(text(name))));
    const distance = width / Math.max(1, names.length - 1);
    const step = Math.max(
        1,
        Math.ceil((EDGE_NAME_ROOM * widest + TICK_GAP) / distance),
    );
    const even = names.filter((_, index) => index % step === 0);
    if (step === 1 || even.length >= FEWEST_EVEN_PERIODS) return even;
    const hasMiddle =
        names.length >= EDGE_PERIODS &&
        width >= EDGE_PERIODS * widest + 2 * TICK_GAP;
    const last = names.length - 1;
    const shown = new Set(
        hasMiddle ? [0, Math.round(last / 2), last] : [0, last],
    );
    return names.filter((_, index) => shown.has(index));
}

function edgeTick(properties: XAxisTickContentProps) {
    return <EdgeTick {...properties} />;
}

function EdgeTick({ payload, tickFormatter, x, y }: XAxisTickContentProps) {
    const chartWidth = useChartWidth() ?? Infinity;
    const text = String(
        tickFormatter?.(payload.value, payload.index) ?? payload.value,
    );
    const half = textWidthOf(text) / 2;
    return (
        <text
            className="recharts-cartesian-axis-tick-value"
            dy="0.71em"
            fontSize={FONT_SIZE}
            textAnchor="middle"
            x={Math.max(half, Math.min(Number(x), chartWidth - half))}
            y={y}
        >
            {text}
        </text>
    );
}

function nameLinesOf(name: string, width: number): string[] {
    const lettersPerLine = Math.max(1, Math.floor(width / LETTER_WIDTH));
    const lines: string[] = [];
    for (const part of name.split(NAME_BREAK)) {
        const first = lines.length;
        for (const word of part.split(' ')) {
            const longer = `${lines.at(-1) ?? ''} ${word}`;
            if (lines.length > first && longer.length <= lettersPerLine)
                lines[lines.length - 1] = longer;
            else lines.push(word);
        }
    }
    return lines;
}

function nameTick(properties: XAxisTickContentProps) {
    return <NameTick {...properties} />;
}

function NameTick({ payload, visibleTicksCount, x, y }: XAxisTickContentProps) {
    const plot = usePlotArea();
    const width =
        plot === undefined
            ? Infinity
            : nameWidthOf(plot.width, visibleTicksCount);
    return (
        <text
            className="recharts-cartesian-axis-tick-value"
            fontSize={FONT_SIZE}
            textAnchor="middle"
            x={x}
            y={y}
        >
            {nameLinesOf(String(payload.value), width).map((line, index) => (
                <tspan
                    dy={index === 0 ? '0.71em' : LINE_HEIGHT}
                    key={`${String(index)}-${line}`}
                    x={x}
                >
                    {line}
                </tspan>
            ))}
        </text>
    );
}

function nameWidthOf(plotWidth: number, count: number): number {
    return plotWidth / Math.max(1, count) - TICK_GAP;
}

function textWidthOf({ length }: string): number {
    return length * LETTER_WIDTH;
}

function thinned(
    ticks: readonly number[],
    text: TickText,
    width = Infinity,
): number[] {
    const widest = Math.max(
        0,
        ...ticks.map((tick) => textWidthOf(text(tick)) + TICK_GAP),
    );
    const every = Math.max(1, Math.ceil((ticks.length * widest) / width));
    const zero = Math.max(0, ticks.indexOf(0));
    const shown = ticks.filter((_, index) => (index - zero) % every === 0);
    return shown.length > 1 || ticks.length < 2
        ? shown
        : [ticks[zero], ticks[zero === 0 ? ticks.length - 1 : 0]].filter(
              (tick) => tick !== undefined,
          );
}
