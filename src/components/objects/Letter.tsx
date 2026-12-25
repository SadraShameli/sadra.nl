import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import { FittedText } from './FittedText';
import { FloorShadow } from './FloorShadow';
import { lastLines } from './lastLines';
import { LetterState } from './LetterState';
import { ObjectFrame, type ObjectProps } from './ObjectFrame';
import { ObjectEasing, type ObjectMotion } from './ObjectMotion';
import {
    CastPaint,
    LeatherPaint,
    ObjectPaint,
    paintId,
    paintUrl,
    PaperPaint,
} from './ObjectPaints';
import { ObjectKind, ObjectPart } from './ObjectPart';
import { BrokenWaxSeal, WaxPaint, WaxSeal } from './WaxSeal';

const RULED_LINES = [228, 206, 228, 180, 120];
const WRITING = { fontSize: 21, left: 86, spacing: 24, top: 98, width: 236 };

const HOVER_MOTIONS: Record<LetterState, readonly ObjectMotion[]> = {
    [LetterState.Broken]: [
        {
            keyframes: [
                { transform: 'translate(16px, 16px) rotate(20deg)' },
                {
                    offset: 0.4,
                    transform: 'translate(20px, 20px) rotate(27deg)',
                },
                { transform: 'translate(16px, 16px) rotate(20deg)' },
            ],
            part: ObjectPart.SealRight,
            timing: { duration: 700, easing: ObjectEasing.Out },
        },
    ],
    [LetterState.Open]: [
        {
            keyframes: [
                { transform: 'none' },
                { offset: 0.45, transform: 'translateY(-16px)' },
                { transform: 'none' },
            ],
            part: ObjectPart.Page,
            timing: { duration: 900, easing: ObjectEasing.Out },
        },
    ],
    [LetterState.Sealed]: [
        {
            keyframes: [
                { transform: 'none' },
                { offset: 0.4, transform: 'scale(0.93) rotate(8deg)' },
                { transform: 'none' },
            ],
            part: ObjectPart.Seal,
            timing: { duration: 640, easing: ObjectEasing.Out },
        },
    ],
};

interface LetterProps extends ObjectProps {
    readonly email?: string;
    readonly message?: string;
    readonly state: LetterState;
}

export function Letter({
    className,
    email,
    message,
    refusals,
    state,
}: LetterProps) {
    const base = useId();
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS[state]}
            kind={ObjectKind.Letter}
            refusals={refusals}
            state={state}
        >
            <defs>
                <LeatherPaint base={base} />
                <WaxPaint base={base} />
                <CastPaint base={base} />
                <PaperPaint base={base} />
                <linearGradient
                    id={paintId(base, ObjectPaint.Flap)}
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                >
                    <stop offset="0" stopColor="var(--object-leather)" />
                    <stop offset="1" stopColor="var(--object-leather-light)" />
                </linearGradient>
                <clipPath id={paintId(base, ObjectPaint.PocketClip)}>
                    <path d="M0-200h400v536H0z" />
                </clipPath>
            </defs>
            <FloorShadow base={base} radius={160} />
            <g data-part={ObjectPart.Body}>
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <rect
                        className="fill-object-leather-dark"
                        height="190"
                        rx="14"
                        width="320"
                        x="40"
                        y="160"
                    />
                </g>
                <path
                    d="M44 162h312L216 284q-16 12-32 0z"
                    data-part={ObjectPart.FlapBack}
                    fill={paintUrl(base, ObjectPaint.Flap)}
                />
                <g clipPath={paintUrl(base, ObjectPaint.PocketClip)}>
                    <LetterPage base={base}>
                        {message === undefined ? (
                            <AddressLines email={email} />
                        ) : (
                            <MessageLines message={message} />
                        )}
                    </LetterPage>
                </g>
                <path
                    d="M40 176v160a14 14 0 0 0 14 14h292a14 14 0 0 0 14-14V176L214 276q-14 9-28 0z"
                    fill={paintUrl(base, ObjectPaint.Leather)}
                />
                <path
                    className="fill-none stroke-object-leather-dark/60"
                    d="M46 344l132-92M354 344l-132-92"
                    strokeWidth="2"
                />
                <path
                    className="stroke-object-engraving/34"
                    d="M40 171a12 12 0 0 1 12-12h296a12 12 0 0 1 12 12l-1 6L218 288q-18 13-36 0L41 177z"
                    data-part={ObjectPart.FlapFront}
                    fill={paintUrl(base, ObjectPaint.Flap)}
                    strokeWidth="1.5"
                />
                <g transform="translate(200 276)">
                    {state === LetterState.Broken ? (
                        <BrokenWaxSeal base={base} />
                    ) : (
                        <WaxSeal base={base} />
                    )}
                </g>
            </g>
        </ObjectFrame>
    );
}

function AddressLines({ email }: { readonly email: string | undefined }) {
    const t = useTranslations('common.objects');
    return (
        <>
            <path
                className="fill-none stroke-object-paper-line"
                d="M88 86h40M88 138h224M88 156h190"
                strokeLinecap="round"
                strokeWidth="3"
            />
            <FittedText
                className="fill-object-paper-ink font-serif italic"
                fontSize={21}
                placeholder={t('exampleEmail')}
                text={email}
                width={224}
                x={88}
                y={118}
            />
        </>
    );
}

function LetterPage({
    base,
    children,
}: {
    readonly base: string;
    readonly children: ReactNode;
}) {
    return (
        <g data-part={ObjectPart.Page}>
            <rect
                className="stroke-object-paper-line"
                fill={paintUrl(base, ObjectPaint.Paper)}
                height="260"
                rx="6"
                strokeWidth="2"
                width="272"
                x="64"
                y="62"
            />
            {children}
        </g>
    );
}

function MessageLines({ message }: { readonly message: string }) {
    const lines = lastLines(message, WRITING, RULED_LINES.length);
    return RULED_LINES.map((ruledWidth, index) => {
        const y = WRITING.top + index * WRITING.spacing;
        const line = lines[index];
        return line === undefined ? (
            <path
                className="fill-none stroke-object-paper-line"
                d={`M${WRITING.left} ${y - 5}h${ruledWidth}`}
                key={y}
                strokeLinecap="round"
                strokeWidth="3"
            />
        ) : (
            <text
                className="fill-object-paper-ink font-serif italic"
                fontSize={WRITING.fontSize}
                key={y}
                x={WRITING.left}
                y={y}
            >
                {line}
            </text>
        );
    });
}
