import { useId } from 'react';

import { FloorShadow } from './FloorShadow';
import { ObjectFrame, type PoweredObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    BrassPaint,
    CastPaint,
    ObjectPaint,
    paintId,
    type PaintProps,
    paintUrl,
    PaperPaint,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';

const RELIT: Keyframe[] = [
    { opacity: 0, scale: 0 },
    { offset: 0.18, opacity: 1, scale: '1.12 1.2' },
    { offset: 0.34, opacity: 1, scale: '0.94 1' },
    { offset: 0.52, opacity: 1, scale: '1.04 1.1' },
    { offset: 0.78, opacity: 1, scale: '0.9 0.86' },
    { opacity: 0, scale: 0 },
];

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    ObjectPart.Flame,
    ObjectPart.Glow,
].map((part) => ({
    keyframes: RELIT,
    part,
    timing: { duration: 2000, easing: ObjectEasing.Soft },
}));

export function Candle({ className, isPowered, refusals }: PoweredObjectProps) {
    const base = useId();
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            isPowered={isPowered}
            kind={ObjectKind.Candle}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <BrassPaint base={base} isUpright />
                <PaperPaint base={base} />
                <CastPaint base={base} />
                <radialGradient id={paintId(base, ObjectPaint.Glow)}>
                    <stop
                        offset="0"
                        stopColor="var(--object-brass-light)"
                        stopOpacity="0.75"
                    />
                    <stop
                        offset="1"
                        stopColor="var(--object-brass-light)"
                        stopOpacity="0"
                    />
                </radialGradient>
                <linearGradient
                    gradientUnits="userSpaceOnUse"
                    id={paintId(base, ObjectPaint.Smoke)}
                    x1="0"
                    x2="0"
                    y1="118"
                    y2="-40"
                >
                    <stop
                        offset="0"
                        stopColor="var(--object-paper-line)"
                        stopOpacity="0.2"
                    />
                    <stop offset="0.3" stopColor="var(--object-paper-line)" />
                    <stop
                        offset="1"
                        stopColor="var(--object-paper-line)"
                        stopOpacity="0"
                    />
                </linearGradient>
                <linearGradient id={paintId(base, ObjectPaint.WaxShade)}>
                    <stop
                        offset="0"
                        stopColor="var(--object-brass-dark)"
                        stopOpacity="0.4"
                    />
                    <stop
                        offset="0.3"
                        stopColor="var(--object-glint)"
                        stopOpacity="0.5"
                    />
                    <stop
                        offset="1"
                        stopColor="var(--object-brass-dark)"
                        stopOpacity="0.55"
                    />
                </linearGradient>
            </defs>
            <FloorShadow base={base} radius={140} y={386} />
            <g data-part={ObjectPart.Body}>
                <circle
                    cx="199"
                    cy="104"
                    data-part={ObjectPart.Glow}
                    fill={paintUrl(base, ObjectPaint.Glow)}
                    r="96"
                />
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <Chamberstick base={base} />
                    <WaxStick base={base} />
                </g>
                <path
                    className="fill-none"
                    d="M197 118c-26-22 30-44 6-74s26-42 2-84"
                    data-part={ObjectPart.Smoke}
                    pathLength="1"
                    stroke={paintUrl(base, ObjectPaint.Smoke)}
                    strokeLinecap="round"
                    strokeWidth="9"
                />
                <g data-part={ObjectPart.Flame}>
                    <path
                        className="stroke-object-brass-light"
                        d="M198 146c-26 0-32-22-22-42 7-14 18-22 21-46 14 20 27 36 27 56 0 20-10 32-26 32z"
                        fill="var(--object-brass)"
                        strokeWidth="3"
                    />
                    <path
                        className="fill-object-glint/85"
                        d="M198 142c-14 0-17-12-11-23 4-8 9-12 11-24 7 12 13 20 13 30 0 11-5 17-13 17z"
                    />
                </g>
            </g>
        </ObjectFrame>
    );
}

function Chamberstick({ base }: PaintProps) {
    const brass = paintUrl(base, ObjectPaint.Brass);
    return (
        <>
            <circle
                className="fill-none"
                cx="342"
                cy="318"
                r="27"
                stroke={brass}
                strokeWidth="12"
            />
            <path d="M58 322c4 40 48 58 142 58s138-18 142-58z" fill={brass} />
            <ellipse
                cx="200"
                cy="322"
                fill={paintUrl(base, ObjectPaint.Bar)}
                rx="142"
                ry="25"
            />
            <ellipse
                className="fill-object-leather-dark/45"
                cx="200"
                cy="324"
                rx="124"
                ry="17"
            />
            <path
                className="fill-none stroke-object-glint/55"
                d="M84 346c22 18 58 24 96 26"
                strokeLinecap="round"
                strokeWidth="3"
            />
        </>
    );
}

function WaxStick({ base }: PaintProps) {
    const body = 'M169 160c0-9 62-9 62 0v146h-62z';
    return (
        <>
            <path d={body} fill={paintUrl(base, ObjectPaint.Paper)} />
            <path d={body} fill={paintUrl(base, ObjectPaint.WaxShade)} />
            <path
                className="fill-object-glint/70"
                d="M170 160c12-7 48-7 60 0-10 8-50 8-60 0z"
            />
            <path
                className="fill-object-glint/60"
                d="M168 160c10 5 24 6 32 6-2 8-7 8-8 18-1 9-9 9-9 0 0-6-5-6-5 4v38c0 9-10 9-10 0z"
            />
            <path
                d="M158 284h84l-6 42c-10 8-62 8-72 0z"
                fill={paintUrl(base, ObjectPaint.Brass)}
            />
            <rect
                fill={paintUrl(base, ObjectPaint.Bar)}
                height="13"
                rx="6"
                width="100"
                x="150"
                y="276"
            />
            <path
                className="fill-none stroke-object-paper-ink"
                d="M200 160c2-14-1-24-3-34"
                strokeLinecap="round"
                strokeWidth="5"
            />
            <circle cx="197" cy="124" fill="var(--object-brass)" r="4.5" />
        </>
    );
}
