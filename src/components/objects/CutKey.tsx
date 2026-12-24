'use client';

import { useId, useState } from 'react';

import { FloorShadow } from './FloorShadow';
import { KeyShavings } from './KeyShavings';
import { ObjectFrame, type ObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import { BrassPaint, CastPaint, ObjectPaint, paintUrl } from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';

const CUT_DEPTHS = [16, 30, 10, 24, 34, 14, 27, 8, 32, 20, 28, 12];
const BIT_HEIGHT = 46;
const BIT_LEFT = 196;
const BIT_SPACING = 15;
const BIT_TOP = 208;
const SHAVING_TOP = 250;

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            {
                offset: 0.4,
                transform: 'translate(-42.44px, 54.33px) rotate(-4deg)',
            },
        ],
        part: ObjectPart.Body,
        timing: { duration: 900, easing: ObjectEasing.Soft },
    },
];

interface CutKeyProps extends ObjectProps {
    readonly cuts: number;
}

export function CutKey({ className, cuts, refusals }: CutKeyProps) {
    const base = useId();
    const [settledCuts, setSettledCuts] = useState(cuts);
    if (cuts < settledCuts) setSettledCuts(cuts);
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            kind={ObjectKind.Key}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <BrassPaint base={base} isUpright />
                <CastPaint base={base} />
            </defs>
            <FloorShadow base={base} radius={150} y={340} />
            <g data-part={ObjectPart.Body}>
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <path
                        d="M92 118a82 82 0 1 0 0 164 82 82 0 0 0 0-164zm0 38a44 44 0 1 1 0 88 44 44 0 0 1 0-88z"
                        fill={paintUrl(base, ObjectPaint.Brass)}
                        fillRule="evenodd"
                    />
                    <rect
                        fill={paintUrl(base, ObjectPaint.Bar)}
                        height="30"
                        rx="6"
                        width="222"
                        x="164"
                        y="182"
                    />
                    <rect
                        fill={paintUrl(base, ObjectPaint.Brass)}
                        height="54"
                        rx="5"
                        width="16"
                        x="164"
                        y="170"
                    />
                    {CUT_DEPTHS.map((depth, index) => (
                        <rect
                            data-part={ObjectPart.Cut}
                            fill={paintUrl(base, ObjectPaint.Bar)}
                            height={BIT_HEIGHT}
                            key={bitLeft(index)}
                            style={{
                                scale: `1 ${index < cuts ? (BIT_HEIGHT - depth) / BIT_HEIGHT : 1}`,
                            }}
                            width="15.5"
                            x={bitLeft(index)}
                            y={BIT_TOP}
                        />
                    ))}
                </g>
                <path
                    className="fill-none stroke-object-glint/55"
                    d="M184 190h192"
                    strokeLinecap="round"
                    strokeWidth="2"
                />
                <circle
                    className="fill-none stroke-object-brass-light/55"
                    cx="92"
                    cy="200"
                    r="63"
                    strokeWidth="1.5"
                />
                {CUT_DEPTHS.map(
                    (_, index) =>
                        index >= settledCuts &&
                        index < cuts && (
                            <KeyShavings
                                cut={index}
                                key={bitLeft(index)}
                                x={bitLeft(index) + BIT_SPACING / 2}
                                y={SHAVING_TOP}
                            />
                        ),
                )}
            </g>
        </ObjectFrame>
    );
}

function bitLeft(index: number): number {
    return BIT_LEFT + index * BIT_SPACING;
}
