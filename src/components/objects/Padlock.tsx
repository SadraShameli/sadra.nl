import { useId } from 'react';

import { BrassBody } from './BrassBody';
import { FloorShadow } from './FloorShadow';
import { ObjectFrame, type ObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    BrassPaint,
    CastPaint,
    ObjectPaint,
    paintId,
    paintUrl,
    TubePaint,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';
import { Shackle } from './Shackle';

const DEGREES_PER_TURN = 30;
const RING_MARKS = Array.from({ length: 12 }, (_, index) => index);
const LONG_MARK_EVERY = 3;

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            { transform: 'none' },
            { offset: 0.4, transform: 'translateY(-12px)' },
            { transform: 'none' },
        ],
        part: ObjectPart.Shackle,
        timing: { duration: 760, easing: ObjectEasing.Out },
    },
    {
        keyframes: [{ transform: 'none' }, { transform: 'rotate(90deg)' }],
        part: ObjectPart.Ring,
        timing: { duration: 900, easing: ObjectEasing.Out },
    },
];

interface PadlockProps extends ObjectProps {
    readonly isOpen?: boolean;
    readonly turns?: number;
}

export function Padlock({
    className,
    isOpen,
    refusals,
    turns = 0,
}: PadlockProps) {
    const base = useId();
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            isOpen={isOpen}
            kind={ObjectKind.Padlock}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <TubePaint base={base} />
                <CastPaint base={base} />
                <radialGradient
                    cx="0.5"
                    cy="0.3"
                    id={paintId(base, ObjectPaint.KeyholePlate)}
                    r="0.8"
                >
                    <stop offset="0" stopColor="var(--object-leather-dark)" />
                    <stop offset="1" stopColor="var(--object-leather)" />
                </radialGradient>
            </defs>
            <FloorShadow base={base} radius={130} />
            <g data-part={ObjectPart.Body}>
                <Shackle base={base} legLength={82} thickness={32}>
                    <path
                        className="fill-none stroke-object-glint/50"
                        d="M126 206v-74a74 74 0 0 1 40-65"
                        strokeLinecap="round"
                        strokeWidth="3"
                    />
                </Shackle>
                <BrassBody
                    base={base}
                    height={180}
                    radius={38}
                    shineMargin={38}
                    width={252}
                    x={74}
                    y={182}
                />
                <g
                    className="stroke-object-leather-dark"
                    data-part={ObjectPart.Ring}
                    strokeLinecap="round"
                    strokeWidth="3"
                    style={{ rotate: `${turns * DEGREES_PER_TURN}deg` }}
                >
                    {RING_MARKS.map((mark) => (
                        <path
                            d={`M200 216v${mark % LONG_MARK_EVERY === 0 ? 11 : 7}`}
                            key={mark}
                            opacity="0.72"
                            transform={`rotate(${mark * DEGREES_PER_TURN} 200 272)`}
                        />
                    ))}
                </g>
                <circle
                    className="stroke-object-brass-light/80"
                    cx="200"
                    cy="272"
                    fill={paintUrl(base, ObjectPaint.KeyholePlate)}
                    r="40"
                    strokeWidth="2.5"
                />
                <g
                    className="fill-object-keyhole"
                    data-part={ObjectPart.Keyhole}
                >
                    <circle cx="200" cy="263" r="11" />
                    <path d="M194 266h12l5 28h-22z" />
                </g>
            </g>
        </ObjectFrame>
    );
}
