'use client';

import { type MotionValue, useMotionValue, useScroll } from 'framer-motion';
import { type RefObject } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';

export interface StageProgress {
    readonly exact: MotionValue<number>;
    readonly isStill: boolean;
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
    return { exact: isStill ? resting : scrollYProgress, isStill };
}
