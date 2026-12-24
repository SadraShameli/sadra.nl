import { useId } from 'react';

import { FloorShadow } from './FloorShadow';
import { ObjectFrame, type PoweredObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    BrassPaint,
    CastPaint,
    EnamelPaint,
    LeatherPaint,
    ObjectPaint,
    paintId,
    type PaintProps,
    paintUrl,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';

const SCREWS = [
    [88, 72],
    [312, 72],
    [88, 356],
    [312, 356],
] as const;

const SPARKS = [
    'M176 104l-26-16',
    'M182 92l-12-28',
    'M200 86v-30',
    'M218 92l12-28',
    'M224 104l26-16',
];

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            { transform: 'none' },
            { offset: 0.35, transform: 'rotate(-30deg)' },
            { offset: 0.5, transform: 'rotate(-26deg)' },
            { transform: 'none' },
        ],
        part: ObjectPart.Lever,
        timing: { duration: 900, easing: ObjectEasing.Soft },
    },
];

export function PowerSwitch({
    className,
    isPowered,
    refusals,
}: PoweredObjectProps) {
    const base = useId();
    const bar = paintUrl(base, ObjectPaint.Bar);
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            isPowered={isPowered}
            kind={ObjectKind.PowerSwitch}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <BrassPaint base={base} isUpright />
                <LeatherPaint base={base} />
                <EnamelPaint base={base} />
                <CastPaint base={base} />
                <radialGradient id={paintId(base, ObjectPaint.Glow)}>
                    <stop offset="0" stopColor="var(--object-brass-light)" />
                    <stop
                        offset="1"
                        stopColor="var(--object-brass-light)"
                        stopOpacity="0"
                    />
                </radialGradient>
            </defs>
            <FloorShadow base={base} radius={140} y={392} />
            <g data-part={ObjectPart.Body}>
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <rect
                        fill={paintUrl(base, ObjectPaint.Leather)}
                        height="332"
                        rx="34"
                        width="272"
                        x="64"
                        y="48"
                    />
                </g>
                <rect
                    className="fill-none"
                    height="312"
                    rx="26"
                    stroke={paintUrl(base, ObjectPaint.Brass)}
                    strokeWidth="6"
                    width="252"
                    x="74"
                    y="58"
                />
                {SCREWS.map(([x, y]) => (
                    <g key={`${x} ${y}`}>
                        <circle
                            cx={x + (x < 200 ? 10 : -10)}
                            cy={y + (y < 200 ? 10 : -10)}
                            fill={bar}
                            r="8"
                        />
                        <path
                            className="stroke-object-leather-dark"
                            d={`M${x + (x < 200 ? 10 : -10) - 4} ${y + (y < 200 ? 10 : -10) + 3}l8-6`}
                            strokeWidth="2"
                        />
                    </g>
                ))}
                <StatusLamp base={base} />
                <g
                    className="stroke-object-brass-light"
                    data-part={ObjectPart.Spark}
                    strokeLinecap="round"
                    strokeWidth="5"
                >
                    {SPARKS.map((spark) => (
                        <path d={spark} key={spark} />
                    ))}
                </g>
                <rect
                    fill={bar}
                    height="20"
                    rx="6"
                    width="88"
                    x="156"
                    y="142"
                />
                <rect
                    fill={bar}
                    height="54"
                    rx="6"
                    width="20"
                    x="170"
                    y="112"
                />
                <rect
                    fill={bar}
                    height="24"
                    rx="6"
                    width="100"
                    x="150"
                    y="312"
                />
                <Lever base={base} />
                <circle
                    className="stroke-object-leather-dark/60"
                    cx="200"
                    cy="306"
                    fill={paintUrl(base, ObjectPaint.Brass)}
                    r="21"
                    strokeWidth="1.5"
                />
                <path
                    className="stroke-object-leather-dark"
                    d="M190 313l20-14"
                    strokeLinecap="round"
                    strokeWidth="4"
                />
                <rect
                    fill={bar}
                    height="54"
                    rx="6"
                    width="20"
                    x="210"
                    y="112"
                />
            </g>
        </ObjectFrame>
    );
}

function Lever({ base }: PaintProps) {
    const brass = paintUrl(base, ObjectPaint.Brass);
    return (
        <g data-part={ObjectPart.Lever}>
            <g filter={paintUrl(base, ObjectPaint.Cast)}>
                <rect
                    fill={brass}
                    height="216"
                    rx="7"
                    width="24"
                    x="188"
                    y="94"
                />
                <rect
                    fill={paintUrl(base, ObjectPaint.Bar)}
                    height="16"
                    rx="5"
                    width="38"
                    x="181"
                    y="84"
                />
                <path
                    d="M184 86c-4-22-12-34-12-52a28 28 0 0 1 56 0c0 18-8 30-12 52z"
                    fill={paintUrl(base, ObjectPaint.Enamel)}
                    stroke="var(--object-brass-dark)"
                    strokeWidth="2.5"
                />
            </g>
            <path
                className="fill-none stroke-object-brass-light/70"
                d="M194 106v176"
                strokeLinecap="round"
                strokeWidth="2"
            />
        </g>
    );
}

function StatusLamp({ base }: PaintProps) {
    return (
        <>
            <circle
                cx="122"
                cy="226"
                data-part={ObjectPart.Glow}
                fill={paintUrl(base, ObjectPaint.Glow)}
                r="50"
            />
            <circle
                cx="122"
                cy="226"
                fill={paintUrl(base, ObjectPaint.Brass)}
                r="20"
            />
            <circle
                className="fill-object-paper-line"
                cx="122"
                cy="226"
                r="13"
            />
            <circle
                cx="122"
                cy="226"
                data-part={ObjectPart.Lamp}
                fill={paintUrl(base, ObjectPaint.Enamel)}
                r="13"
            />
        </>
    );
}
