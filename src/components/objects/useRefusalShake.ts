'use client';

import { type RefObject, useEffect, useRef } from 'react';

import { isReducedMotionPreferred } from '~/components/useIsReducedMotion';

import { playMotion, REFUSAL_MOTION } from './ObjectMotion';

export function useRefusalShake(
    frame: RefObject<HTMLElement | null>,
    refusals: number,
): void {
    const seenRefusals = useRef(refusals);
    useEffect(() => {
        const isRefused = refusals > seenRefusals.current;
        seenRefusals.current = refusals;
        if (!isRefused || !frame.current || isReducedMotionPreferred()) return;
        playMotion(frame.current, REFUSAL_MOTION);
    }, [frame, refusals]);
}
