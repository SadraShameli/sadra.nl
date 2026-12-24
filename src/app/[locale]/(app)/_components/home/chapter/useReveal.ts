'use client';

import { type RefObject, useEffect } from 'react';

import { isReducedMotionPreferred } from '~/components/useIsReducedMotion';

export enum RevealState {
    Armed = 'armed',
    Playing = 'playing',
}

const REVEAL_MARGIN = '0px 0px -14% 0px';

export function useReveal(reference: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const element = reference.current;
        if (
            element === null ||
            isReducedMotionPreferred() ||
            element.getBoundingClientRect().top < window.innerHeight
        )
            return;
        element.dataset.reveal = RevealState.Armed;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting) return;
                observer.disconnect();
                element.dataset.reveal = RevealState.Playing;
            },
            { rootMargin: REVEAL_MARGIN },
        );
        observer.observe(element);
        return () => {
            observer.disconnect();
            delete element.dataset.reveal;
        };
    }, [reference]);
}
