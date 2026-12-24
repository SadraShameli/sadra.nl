'use client';

import { useId, useRef } from 'react';

import { FloorShadow } from './FloorShadow';
import { ObjectFrame, type ObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    BrassPaint,
    CastPaint,
    LeatherPaint,
    ObjectPaint,
    paintId,
    paintUrl,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';
import { useScrollTurn } from './useScrollTurn';

const DEGREES_PER_MARK = 15;
const DEGREES_PER_SPOKE = 72;
const DIAL_MARKS = Array.from({ length: 24 }, (_, index) => index);
const FEET = [78, 276];
const HINGES = [126, 246];
const LONG_MARK_EVERY = 6;
const SPOKES = Array.from({ length: 5 }, (_, index) => index);

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            { transform: 'none' },
            { transform: `rotate(${DEGREES_PER_SPOKE}deg)` },
        ],
        part: ObjectPart.Handwheel,
        timing: { duration: 1000, easing: ObjectEasing.Soft },
    },
];

export function Vault({ className, refusals }: ObjectProps) {
    const base = useId();
    const body = useRef<SVGGElement>(null);
    useScrollTurn(body);
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            kind={ObjectKind.Vault}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <BrassPaint base={base} isUpright />
                <LeatherPaint base={base} />
                <CastPaint base={base} />
                <radialGradient
                    cx="0.5"
                    cy="0.3"
                    id={paintId(base, ObjectPaint.DialPlate)}
                    r="0.8"
                >
                    <stop offset="0" stopColor="var(--object-leather)" />
                    <stop offset="1" stopColor="var(--object-leather-dark)" />
                </radialGradient>
            </defs>
            <FloorShadow base={base} radius={150} y={380} />
            <g data-part={ObjectPart.Body} ref={body}>
                {FEET.map((x) => (
                    <rect
                        fill={paintUrl(base, ObjectPaint.Bar)}
                        height="22"
                        key={x}
                        rx="6"
                        width="46"
                        x={x}
                        y="352"
                    />
                ))}
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <rect
                        fill={paintUrl(base, ObjectPaint.Leather)}
                        height="312"
                        rx="38"
                        width="312"
                        x="44"
                        y="48"
                    />
                </g>
                <rect
                    className="fill-none stroke-object-engraving/42"
                    height="296"
                    rx="31"
                    strokeWidth="1.5"
                    width="296"
                    x="52"
                    y="56"
                />
                <rect
                    className="fill-none"
                    height="236"
                    rx="22"
                    stroke={paintUrl(base, ObjectPaint.Brass)}
                    strokeWidth="10"
                    width="236"
                    x="82"
                    y="86"
                />
                <rect
                    className="fill-object-leather-dark/55"
                    height="224"
                    rx="17"
                    width="224"
                    x="88"
                    y="92"
                />
                <path
                    className="fill-none stroke-object-glint/25"
                    d="M104 94h180"
                    strokeLinecap="round"
                    strokeWidth="2"
                />
                {HINGES.map((y) => (
                    <rect
                        fill={paintUrl(base, ObjectPaint.Bar)}
                        height="40"
                        key={y}
                        rx="6"
                        width="20"
                        x="66"
                        y={y}
                    />
                ))}
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <g
                        data-part={ObjectPart.Handwheel}
                        fill={paintUrl(base, ObjectPaint.Brass)}
                    >
                        {SPOKES.map((spoke) => (
                            <g
                                key={spoke}
                                transform={`rotate(${spoke * DEGREES_PER_SPOKE} 200 204)`}
                            >
                                <rect
                                    height="88"
                                    rx="7"
                                    width="14"
                                    x="193"
                                    y="116"
                                />
                                <circle cx="200" cy="114" r="14" />
                            </g>
                        ))}
                    </g>
                </g>
                <VaultDial base={base} />
            </g>
        </ObjectFrame>
    );
}

function VaultDial({ base }: { readonly base: string }) {
    return (
        <g data-part={ObjectPart.Dial}>
            <circle
                cx="200"
                cy="204"
                fill={paintUrl(base, ObjectPaint.Brass)}
                r="50"
            />
            <circle
                className="fill-none stroke-object-brass-light/55"
                cx="200"
                cy="204"
                r="43"
                strokeWidth="1.5"
            />
            <g
                className="stroke-object-leather-dark"
                strokeLinecap="round"
                strokeWidth="3"
            >
                {DIAL_MARKS.map((mark) => (
                    <path
                        d={`M200 160v${mark % LONG_MARK_EVERY === 0 ? 11 : 6}`}
                        key={mark}
                        transform={`rotate(${mark * DEGREES_PER_MARK} 200 204)`}
                    />
                ))}
            </g>
            <circle
                className="stroke-object-brass-light/80"
                cx="200"
                cy="204"
                fill={paintUrl(base, ObjectPaint.DialPlate)}
                r="25"
                strokeWidth="2.5"
            />
            <path
                className="stroke-object-engraving"
                d="M200 184v12"
                strokeLinecap="round"
                strokeWidth="4"
            />
        </g>
    );
}
