'use client';

import { type MotionValue, useMotionValue, useScroll } from 'framer-motion';
import { type RefObject } from 'react';

import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';
import { useIsReducedMotion } from '~/components/useIsReducedMotion';

const FLAT_STAGE_QUERY =
    '(width >= 560px) and (height < 560px) and (aspect-ratio >= 9 / 10)';

export enum FlatStage {
    Rests = 'rests',
    Scrolls = 'scrolls',
}

export interface StageProgress {
    readonly exact: MotionValue<number>;
    readonly isStill: boolean;
}

export function useStageProgress(
    target: RefObject<HTMLElement | null>,
    restingAt: number,
    startsAt = 0,
    flatStage = FlatStage.Scrolls,
): StageProgress {
    const isStill = useIsReducedMotion();
    const isFlat = useDoesMediaMatch(FLAT_STAGE_QUERY);
    const isResting = isStill || (isFlat && flatStage === FlatStage.Rests);
    const resting = useMotionValue(restingAt);
    const { scrollYProgress } = useScroll({
        offset: [`start ${startsAt}`, 'end end'],
        target,
    });
    return { exact: isResting ? resting : scrollYProgress, isStill };
}
