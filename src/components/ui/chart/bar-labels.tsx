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
    readonly note: string;
    readonly text: string;
    readonly value: number;
}

const FONT_SIZE = 12;
const NARROW_FONT_SIZE = 10;
const LINE_HEIGHT = 14;
const GAP = 6;
const NOTE_ROOM_PX = 60;
const WIDE_ROOM_PX = 36;

export const LABELLED_BAR_MARGIN = {
    ...CHART_MARGIN,
    top: 2 * LINE_HEIGHT + GAP,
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
    const hasNotes = room >= NOTE_ROOM_PX;
    return (
        <ZIndexLayer zIndex={DefaultZIndexes.label}>
            {labels.map(({ name, note, text, value }) => {
                const x = xOf(name, { position: 'middle' });
                const isBelow = value < 0;
                const near =
                    (yOf(value) ?? 0) + (isBelow ? GAP + FONT_SIZE / 2 : -GAP);
                const far = near + (isBelow ? LINE_HEIGHT : -LINE_HEIGHT);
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
                            y={!hasNotes || isBelow ? near : far}
                        >
                            {text}
                        </text>
                        {hasNotes && (
                            <text
                                fill="var(--ink-muted)"
                                x={x}
                                y={isBelow ? far : near}
                            >
                                {note}
                            </text>
                        )}
                    </g>
                );
            })}
        </ZIndexLayer>
    );
}
