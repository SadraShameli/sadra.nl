'use client';

import {
    type MotionValue,
    useMotionValue,
    useScroll,
    useSpring,
} from 'framer-motion';
import { type RefObject } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';

const SCROLL_SPRING = { damping: 34, mass: 0.6, stiffness: 160 };

export interface StageProgress {
    readonly exact: MotionValue<number>;
    readonly isStill: boolean;
    readonly smooth: MotionValue<number>;
}

export function useStageProgress(
    target: RefObject<HTMLElement | null>,
    restingAt: number,
    startsAt = 0,
): StageProgress {
    const isStill = useIsReducedMotion();
    const resting = useMotionValue(restingAt);
    const { scrollYProgress } = useScroll({
        offset: [`start ${startsAt}`, 'end end'],
        target,
    });
    const smooth = useSpring(scrollYProgress, SCROLL_SPRING);
    return isStill
        ? { exact: resting, isStill, smooth: resting }
        : { exact: scrollYProgress, isStill, smooth };
}
