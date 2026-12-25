import type { CSSProperties } from 'react';

import {
    ObjectPaint,
    paintId,
    type PaintProps,
    paintUrl,
} from './ObjectPaints';
import { ObjectPart } from './ObjectPart';

const WINDOW = { height: 86, width: 47, y: 218 };
const WINDOW_LEFT = 43;
const WINDOW_SPACING = 53;
const DIGIT_SPACING = 62;
const DIGIT_BASELINE = 276;
const DRUM_DIGITS = [9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const EMPTY_WHEEL_OPACITY = 0.35;

export const WHEEL_COUNT = 6;

interface CodeWheelProps extends PaintProps {
    readonly digit: string | undefined;
    readonly index: number;
}

export function CodeWheel({ base, digit, index }: CodeWheelProps) {
    const x = wheelLeft(index);
    const turn = isDigit(digit) ? Number(digit) : 0;
    return (
        <g clipPath={`url(#${wheelClipId(base, index)})`}>
            <rect {...WINDOW} className="fill-object-drum" x={x} />
            <g
                className="fill-object-digit font-serif font-medium lining-nums"
                data-part={ObjectPart.Wheel}
                fontSize="46"
                opacity={isDigit(digit) ? 1 : EMPTY_WHEEL_OPACITY}
                style={
                    {
                        '--object-wheel': index,
                        '--object-wheel-start': drumOffset(startTurn(index)),
                        translate: drumOffset(turn),
                    } as CSSProperties
                }
                textAnchor="middle"
            >
                {DRUM_DIGITS.map((drumDigit, place) => (
                    <text
                        key={DIGIT_BASELINE + place}
                        x={x + WINDOW.width / 2}
                        y={DIGIT_BASELINE + (place - 1) * DIGIT_SPACING}
                    >
                        {drumDigit}
                    </text>
                ))}
            </g>
            <rect
                {...WINDOW}
                fill={paintUrl(base, ObjectPaint.WheelShade)}
                x={x}
            />
        </g>
    );
}

export function CodeWheelClip({
    base,
    index,
}: PaintProps & { readonly index: number }) {
    return (
        <clipPath id={wheelClipId(base, index)}>
            <rect {...WINDOW} rx="7" x={wheelLeft(index)} />
        </clipPath>
    );
}

function drumOffset(turn: number): string {
    return `0 ${-turn * DIGIT_SPACING}px`;
}

function isDigit(character: string | undefined): boolean {
    return character !== undefined && /^\d$/.test(character);
}

function startTurn(index: number): number {
    return (index * 3 + 5) % 10;
}

function wheelClipId(base: string, index: number): string {
    return `${paintId(base, ObjectPaint.WheelClip)}-${index}`;
}

function wheelLeft(index: number): number {
    return WINDOW_LEFT + index * WINDOW_SPACING;
}
