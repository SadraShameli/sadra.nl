import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { CandleMark } from './CandleMark';
import { FittedText } from './FittedText';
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

const CARD = { height: 222, rx: 20, width: 356, x: 22 };
const CARD_TOP = 112;
const BACK_CARD_TOP = 104;
const TEXT_LEFT = 50;

const HOVER_MOTIONS: readonly ObjectMotion[] = [
    {
        keyframes: [
            { transform: 'translateX(0) skewX(-18deg)' },
            { transform: 'translateX(760px) skewX(-18deg)' },
        ],
        part: ObjectPart.Sheen,
        timing: { duration: 1100, easing: ObjectEasing.Soft },
    },
];

interface MemberCardProps extends ObjectProps {
    readonly email: string;
    readonly name: string;
}

export function MemberCard({
    className,
    email,
    name,
    refusals,
}: MemberCardProps) {
    const t = useTranslations('common.objects');
    const base = useId();
    return (
        <ObjectFrame
            className={className}
            hoverMotions={HOVER_MOTIONS}
            kind={ObjectKind.Card}
            refusals={refusals}
        >
            <defs>
                <BrassPaint base={base} />
                <LeatherPaint base={base} />
                <CastPaint base={base} />
                <linearGradient id={paintId(base, ObjectPaint.Sheen)}>
                    <stop
                        offset="0"
                        stopColor="var(--object-glint)"
                        stopOpacity="0"
                    />
                    <stop
                        offset="0.5"
                        stopColor="var(--object-glint)"
                        stopOpacity="0.3"
                    />
                    <stop
                        offset="1"
                        stopColor="var(--object-glint)"
                        stopOpacity="0"
                    />
                </linearGradient>
                <clipPath id={paintId(base, ObjectPaint.CardClip)}>
                    <rect {...CARD} y={CARD_TOP} />
                </clipPath>
            </defs>
            <FloorShadow base={base} radius={160} />
            <g data-part={ObjectPart.Back}>
                <rect
                    {...CARD}
                    fill={paintUrl(base, ObjectPaint.Brass)}
                    y={BACK_CARD_TOP}
                />
            </g>
            <g data-part={ObjectPart.Body}>
                <g filter={paintUrl(base, ObjectPaint.Cast)}>
                    <rect
                        {...CARD}
                        fill={paintUrl(base, ObjectPaint.Leather)}
                        y={CARD_TOP}
                    />
                </g>
                <rect
                    className="fill-none stroke-object-engraving/42"
                    height="206"
                    rx="14"
                    strokeWidth="1.5"
                    width="340"
                    x="30"
                    y="120"
                />
                <g className="text-object-engraving">
                    <CandleMark isLit x={58} y={158} />
                    <CandleMark x={82} y={151} />
                </g>
                <path className="stroke-object-engraving/28" d="M50 244h300" />
                <FittedText
                    className="fill-object-engraving font-serif italic"
                    fontSize={29}
                    placeholder={t('yourName')}
                    text={name}
                    width={300}
                    x={TEXT_LEFT}
                    y={284}
                />
                <FittedText
                    className="fill-object-engraving/80 font-sans font-medium"
                    fontSize={14}
                    placeholder={t('exampleEmail')}
                    text={email}
                    width={260}
                    x={TEXT_LEFT}
                    y={308}
                />
                <g clipPath={paintUrl(base, ObjectPaint.CardClip)}>
                    <rect
                        data-part={ObjectPart.Sheen}
                        fill={paintUrl(base, ObjectPaint.Sheen)}
                        height="270"
                        width="130"
                        x="-180"
                        y="90"
                    />
                </g>
            </g>
        </ObjectFrame>
    );
}
