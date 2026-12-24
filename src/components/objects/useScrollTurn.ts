'use client';

import { type RefObject, useEffect } from 'react';

import { isReducedMotionPreferred } from '~/components/useIsReducedMotion';

const SCROLL_TIMELINE = 'animation-timeline: scroll()';

export function useScrollTurn(part: RefObject<null | SVGElement>): void {
    useEffect(() => {
        if (CSS.supports(SCROLL_TIMELINE) || isReducedMotionPreferred()) return;
        const turn = () => {
            part.current?.style.setProperty(
                '--object-scroll',
                String(window.scrollY),
            );
        };
        turn();
        window.addEventListener('scroll', turn, { passive: true });
        return () => window.removeEventListener('scroll', turn);
    }, [part]);
}
