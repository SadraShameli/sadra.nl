'use client';

import {
    motion,
    useMotionTemplate,
    useScroll,
    useTransform,
} from 'framer-motion';
import { useRef } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { CHAPTER_MINUTES, sessionTime } from '~/lib/site/SessionClock';
import { cn } from '~/lib/utilities';

export function SessionRule({
    className,
    label,
    startMinute,
}: {
    readonly className?: string;
    readonly label: string;
    readonly startMinute: number;
}) {
    const rule = useRef<HTMLDivElement>(null);
    const isReducedMotion = useIsReducedMotion();
    const { scrollYProgress } = useScroll({
        offset: ['start 0.95', 'start 0.1'],
        target: rule,
    });
    const time = useTransform(scrollYProgress, (value) =>
        sessionTime(startMinute + value * CHAPTER_MINUTES),
    );
    const remaining = useTransform(scrollYProgress, [0, 1], [100, 0]);
    const clipPath = useMotionTemplate`inset(0 ${remaining}% 0 0)`;

    return (
        <div
            className={cn(
                'flex items-center gap-4 font-mono text-xs text-ink-muted',
                className,
            )}
            ref={rule}
        >
            <span className="text-sm text-ink">{label}</span>
            <span
                aria-hidden
                className="session-ticks relative h-3 flex-1 text-line-strong"
            >
                <motion.span
                    className="session-ticks absolute inset-0 text-camel"
                    style={isReducedMotion ? undefined : { clipPath }}
                />
            </span>
            <motion.span
                aria-hidden
                className="w-[5ch] text-right text-camel tabular-nums"
            >
                {isReducedMotion ? sessionTime(startMinute) : time}
            </motion.span>
        </div>
    );
}
