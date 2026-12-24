import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { EnamelPlate } from './EnamelPlate';
import { FloorShadow } from './FloorShadow';
import { ObjectFrame, type ObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    BrassPaint,
    CastPaint,
    EnamelPaint,
    ObjectPaint,
    paintUrl,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';

const CENTER_Y = 226;
const DEGREES_PER_MARK = 10;
const DIAL_MARKS = Array.from({ length: 36 }, (_, index) => index);
const LONG_MARK_EVERY = 3;
const LOST_NEEDLE_DEGREES = 38;
const POINTS = [
    { direction: 'north', x: 200, y: 166 },
    { direction: 'east', x: 268, y: 234 },
    { direction: 'south', x: 200, y: 302 },
    { direction: 'west', x: 132, y: 234 },
] as const;
const ROSE_TURNS = [45, 0];

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            { transform: `rotate(${LOST_NEEDLE_DEGREES}deg)` },
            {
                offset: 0.55,
                transform: `rotate(${LOST_NEEDLE_DEGREES + 410}deg)`,
            },
            {
                offset: 0.78,
                transform: `rotate(${LOST_NEEDLE_DEGREES + 338}deg)`,
            },
            { transform: `rotate(${LOST_NEEDLE_DEGREES + 360}deg)` },
        ],
        part: ObjectPart.Needle,
        timing: { duration: 1900, easing: ObjectEasing.Soft },
    },
];

export function Compass({ className, refusals }: ObjectProps) {
    const t = useTranslations('common.objects.compass');
    const base = useId();
    const brass = paintUrl(base, ObjectPaint.Brass);
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            kind={ObjectKind.Compass}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <BrassPaint base={base} isUpright />
                <CastPaint base={base} />
                <EnamelPaint base={base} />
            </defs>
            <FloorShadow base={base} radius={120} y={388} />
            <g data-part={ObjectPart.Body}>
                <circle
                    className="fill-none"
                    cx="200"
                    cy="42"
                    r="25"
                    stroke={brass}
                    strokeWidth="11"
                />
                <rect
                    fill={paintUrl(base, ObjectPaint.Bar)}
                    height="30"
                    rx="7"
                    width="42"
                    x="179"
                    y="62"
                />
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <circle cx="200" cy={CENTER_Y} fill={brass} r="146" />
                </g>
                <circle
                    className="fill-none stroke-object-brass-light/60"
                    cx="200"
                    cy={CENTER_Y}
                    r="137"
                    strokeWidth="1.5"
                />
                <EnamelPlate base={base} radius={118} y={CENTER_Y} />
                <g
                    className="stroke-object-leather-dark"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                >
                    {DIAL_MARKS.map((mark) => (
                        <path
                            d={`M200 115v${mark % LONG_MARK_EVERY === 0 ? 14 : 8}`}
                            key={mark}
                            opacity="0.7"
                            transform={`rotate(${mark * DEGREES_PER_MARK} 200 ${CENTER_Y})`}
                        />
                    ))}
                </g>
                {ROSE_TURNS.map((turn) => (
                    <path
                        className="fill-object-paper-line"
                        d="M200 172l9 45 45 9-45 9-9 45-9-45-45-9 45-9z"
                        key={turn}
                        opacity={turn === 0 ? 0.62 : 0.3}
                        transform={`rotate(${turn} 200 ${CENTER_Y})`}
                    />
                ))}
                <g
                    className="fill-object-paper-ink font-serif font-medium"
                    fontSize="27"
                    textAnchor="middle"
                >
                    {POINTS.map(({ direction, x, y }) => (
                        <text key={direction} x={x} y={y}>
                            {t(direction)}
                        </text>
                    ))}
                </g>
                <g data-part={ObjectPart.Needle}>
                    <path
                        className="fill-object-keyhole"
                        d="M200 134l13 92h-26z"
                    />
                    <path
                        className="stroke-object-leather-dark/40"
                        d="M200 318l13-92h-26z"
                        fill={brass}
                    />
                    <path
                        className="fill-object-glint/25"
                        d="M200 134v92h-13z"
                    />
                    <circle
                        className="stroke-object-leather-dark/60"
                        cx="200"
                        cy={CENTER_Y}
                        fill={brass}
                        r="13"
                        strokeWidth="1.5"
                    />
                </g>
                <path
                    className="fill-none stroke-object-glint/55"
                    d="M104 190a103 103 0 0 1 62-61"
                    strokeLinecap="round"
                    strokeWidth="5"
                />
            </g>
        </ObjectFrame>
    );
}
