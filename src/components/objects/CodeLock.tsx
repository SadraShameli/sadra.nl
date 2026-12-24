import { useId } from 'react';

import { BrassBody } from './BrassBody';
import { CodeWheel, CodeWheelClip, WHEEL_COUNT } from './CodeWheel';
import { FloorShadow } from './FloorShadow';
import { ObjectFrame, type ObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    BrassPaint,
    CastPaint,
    ObjectPaint,
    paintId,
    TubePaint,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';
import { Shackle } from './Shackle';

const WHEELS = Array.from({ length: WHEEL_COUNT }, (_, index) => index);

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            { transform: 'none' },
            { offset: 0.4, transform: 'translateY(-10px)' },
            { transform: 'none' },
        ],
        part: ObjectPart.Shackle,
        timing: { duration: 700, easing: ObjectEasing.Out },
    },
];

interface CodeLockProps extends ObjectProps {
    readonly code: string;
    readonly isOpen?: boolean;
}

export function CodeLock({ className, code, isOpen, refusals }: CodeLockProps) {
    const base = useId();
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            isOpen={isOpen}
            kind={ObjectKind.CodeLock}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <TubePaint base={base} />
                <CastPaint base={base} />
                <linearGradient
                    id={paintId(base, ObjectPaint.WheelShade)}
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                >
                    <stop
                        offset="0"
                        stopColor="var(--object-shadow)"
                        stopOpacity="0.72"
                    />
                    <stop
                        offset="0.3"
                        stopColor="var(--object-shadow)"
                        stopOpacity="0"
                    />
                    <stop
                        offset="0.7"
                        stopColor="var(--object-shadow)"
                        stopOpacity="0"
                    />
                    <stop
                        offset="1"
                        stopColor="var(--object-shadow)"
                        stopOpacity="0.78"
                    />
                </linearGradient>
                {WHEELS.map((index) => (
                    <CodeWheelClip base={base} index={index} key={index} />
                ))}
            </defs>
            <FloorShadow base={base} radius={165} y={372} />
            <g data-part={ObjectPart.Body}>
                <Shackle base={base} legLength={62} thickness={28} />
                <BrassBody
                    base={base}
                    height={164}
                    radius={32}
                    shineMargin={40}
                    width={360}
                    x={20}
                    y={180}
                />
                {WHEELS.map((index) => (
                    <CodeWheel
                        base={base}
                        digit={code[index]}
                        index={index}
                        key={index}
                    />
                ))}
                <path
                    className="stroke-object-leather-dark"
                    d="M30 261h9M361 261h9"
                    strokeLinecap="round"
                    strokeWidth="4"
                />
            </g>
        </ObjectFrame>
    );
}
