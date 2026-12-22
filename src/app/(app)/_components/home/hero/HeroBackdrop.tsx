'use client';

import { motion, type MotionValue, useTransform } from 'framer-motion';
import { type CSSProperties } from 'react';

import {
    type Candle,
    CANDLE_BOX_HEIGHT,
    CandleKind,
    DecorativeSeries,
} from '~/lib/site/DecorativeSeries';
import { cn } from '~/lib/utilities';

const NEAR_CANDLES = new DecorativeSeries(7).candles(34);
const FAR_CANDLES = new DecorativeSeries(19).candles(72);

const BODY_CLASS: Readonly<Record<CandleKind, string>> = {
    [CandleKind.Falling]: 'border-line-strong bg-line-strong',
    [CandleKind.Last]: 'border-camel bg-camel',
    [CandleKind.Rising]: 'border-line-strong bg-transparent',
};

export function HeroBackdrop({
    progress,
}: {
    readonly progress: MotionValue<number>;
}) {
    const nearX = useTransform(progress, [0, 1], ['0%', '-22%']);
    const farX = useTransform(progress, [0, 1], ['0%', '-8%']);
    const glow = useTransform(progress, [0, 0.46, 1], [1, 1.35, 0.8]);
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0">
            <motion.div
                className="hero-glow absolute inset-0"
                style={{ scale: glow }}
            />
            <motion.div
                className="absolute top-[24svh] left-0 flex h-[38svh] w-[116%] gap-[0.45vw] opacity-30"
                style={{ x: farX }}
            >
                {FAR_CANDLES.map((candle, index) => (
                    <CandleMark candle={candle} index={index} key={index} />
                ))}
            </motion.div>
            <motion.div
                className="absolute top-[34svh] left-0 flex h-[62svh] w-[134%] gap-[1.1vw] opacity-45"
                style={{ x: nearX }}
            >
                {NEAR_CANDLES.map((candle, index) => (
                    <CandleMark candle={candle} index={index} key={index} />
                ))}
            </motion.div>
        </div>
    );
}

function CandleMark({
    candle,
    index,
}: {
    readonly candle: Candle;
    readonly index: number;
}) {
    return (
        <div
            className="hero-candle relative flex-1"
            style={{ '--candle-index': index } as CSSProperties}
        >
            <span
                className={cn(
                    'absolute left-1/2 w-px',
                    candle.kind === CandleKind.Last
                        ? 'bg-camel'
                        : 'bg-line-strong',
                )}
                style={{
                    height: percentOfBox(candle.wickHeight),
                    top: percentOfBox(candle.wickTop),
                }}
            />
            <span
                className={cn(
                    'absolute inset-x-0 border',
                    BODY_CLASS[candle.kind],
                )}
                style={{
                    height: percentOfBox(candle.bodyHeight),
                    top: percentOfBox(candle.bodyTop),
                }}
            />
        </div>
    );
}

function percentOfBox(value: number): string {
    return `${String((value / CANDLE_BOX_HEIGHT) * 100)}%`;
}
