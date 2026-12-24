import { useId } from 'react';

import { FloorShadow } from './FloorShadow';
import { ObjectFrame, type ObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    BrassPaint,
    CastPaint,
    LeatherPaint,
    ObjectPaint,
    paintId,
    type PaintProps,
    paintUrl,
    PaperPaint,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';
import { WaxPaint, WaxSeal } from './WaxSeal';

const SIGNATURE =
    'M92 286c10-30 24-52 32-44s-14 44-4 46 20-40 32-42-6 38 6 40 14-28 26-30-2 28 10 28 18-22 28-26 8 14 22 8 26-18 48-16';

const PEN_AT_REST = 'translate(268px, 262px)';

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            { transform: PEN_AT_REST },
            { offset: 0.45, transform: 'translate(276px, 244px)' },
            { transform: PEN_AT_REST },
        ],
        part: ObjectPart.Pen,
        timing: { duration: 900, easing: ObjectEasing.Out },
    },
];

export function Deed({ className, refusals }: ObjectProps) {
    const base = useId();
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            kind={ObjectKind.Deed}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <LeatherPaint base={base} />
                <PaperPaint base={base} />
                <WaxPaint base={base} />
                <CastPaint base={base} />
                <linearGradient id={paintId(base, ObjectPaint.Barrel)}>
                    <stop offset="0" stopColor="var(--object-leather-dark)" />
                    <stop
                        offset="0.35"
                        stopColor="var(--object-leather-light)"
                    />
                    <stop offset="1" stopColor="var(--object-leather-dark)" />
                </linearGradient>
            </defs>
            <FloorShadow base={base} radius={140} y={384} />
            <g data-part={ObjectPart.Body}>
                <rect
                    fill={paintUrl(base, ObjectPaint.Leather)}
                    height="322"
                    rx="8"
                    transform="rotate(5 200 200)"
                    width="262"
                    x="70"
                    y="42"
                />
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <path
                        d="M62 40h250l28 30v286a8 8 0 0 1-8 8H62a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8z"
                        fill={paintUrl(base, ObjectPaint.Paper)}
                    />
                </g>
                <path
                    className="object__curl"
                    d="M312 40v22a8 8 0 0 0 8 8h20z"
                />
                <g className="fill-none" strokeLinecap="round" strokeWidth="3">
                    <path
                        className="stroke-object-paper-ink/80"
                        d="M86 88h112"
                        strokeWidth="6"
                    />
                    <path
                        className="stroke-object-paper-line"
                        d="M86 122h220M86 146h198M86 170h220M86 194h150"
                    />
                    <path
                        className="stroke-object-paper-line"
                        d="M86 306h132"
                        strokeWidth="1.5"
                    />
                </g>
                <path
                    className="fill-none stroke-object-paper-ink"
                    d={SIGNATURE}
                    data-part={ObjectPart.Signature}
                    pathLength="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="4"
                />
                <g transform="translate(286 306)">
                    <WaxSeal base={base} />
                </g>
                <g data-part={ObjectPart.Pen}>
                    <FountainPen base={base} />
                </g>
            </g>
        </ObjectFrame>
    );
}

function FountainPen({ base }: PaintProps) {
    const brass = paintUrl(base, ObjectPaint.Brass);
    return (
        <g transform="rotate(38)">
            <path d="M0 0l-9-30h18z" fill={brass} />
            <path
                className="stroke-object-leather-dark"
                d="M0-3v-17"
                strokeWidth="1.5"
            />
            <rect fill={brass} height="17" rx="3" width="20" x="-10" y="-46" />
            <rect
                fill={paintUrl(base, ObjectPaint.Barrel)}
                height="107"
                rx="9"
                width="22"
                x="-11"
                y="-152"
            />
            <rect fill={brass} height="7" width="22" x="-11" y="-104" />
            <path
                className="stroke-object-glint/25"
                d="M-5-142v32"
                strokeLinecap="round"
                strokeWidth="2"
            />
        </g>
    );
}
