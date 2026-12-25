'use client';

import {
    DefaultZIndexes,
    usePlotArea,
    useXAxisScale,
    useYAxisScale,
    ZIndexLayer,
} from 'recharts';

import { CHART_MARGIN } from './chart-axes';

interface BarLabelText {
    readonly name: string;
    readonly text: string;
    readonly value: number;
}

const FONT_SIZE = 12;
const NARROW_FONT_SIZE = 10;
const GAP = 6;
const WIDE_ROOM_PX = 36;

export const LABELLED_BAR_MARGIN = {
    ...CHART_MARGIN,
    top: FONT_SIZE + 2 * GAP,
} as const;

export function BarLabels({
    barCount,
    labels,
}: {
    readonly barCount: number;
    readonly labels: readonly BarLabelText[];
}) {
    const plot = usePlotArea();
    const xOf = useXAxisScale();
    const yOf = useYAxisScale();
    if (plot === undefined || xOf === undefined || yOf === undefined) {
        return null;
    }
    const room = plot.width / Math.max(1, barCount);
    return (
        <ZIndexLayer zIndex={DefaultZIndexes.label}>
            {labels.map(({ name, text, value }) => {
                const x = xOf(name, { position: 'middle' });
                const y =
                    (yOf(value) ?? 0) +
                    (value < 0 ? GAP + FONT_SIZE / 2 : -GAP);
                return (
                    <g
                        data-slot="bar-label"
                        fontSize={FONT_SIZE}
                        key={name}
                        paintOrder="stroke"
                        stroke="var(--surface)"
                        strokeWidth={4}
                        textAnchor="middle"
                    >
                        <text
                            fill="var(--ink)"
                            fontSize={
                                room < WIDE_ROOM_PX
                                    ? NARROW_FONT_SIZE
                                    : FONT_SIZE
                            }
                            fontWeight={500}
                            x={x}
                            y={y}
                        >
                            {text}
                        </text>
                    </g>
                );
            })}
        </ZIndexLayer>
    );
}
