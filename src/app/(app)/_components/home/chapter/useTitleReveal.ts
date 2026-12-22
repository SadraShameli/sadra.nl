'use client';

import { type RefObject, useEffect } from 'react';

import { isReducedMotionPreferred } from '~/components/useIsReducedMotion';

import { RevealState } from './useReveal';

const READING_AREA_MARGIN = '-8% 0px -28% 0px';

export function useTitleReveal(title: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const element = title.current;
        if (element === null || isReducedMotionPreferred()) return;
        const screen = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting === false)
                element.dataset.reveal = RevealState.Armed;
        });
        const readingArea = new IntersectionObserver(
            ([entry]) => {
                if (
                    entry?.isIntersecting === true &&
                    element.dataset.reveal === RevealState.Armed
                )
                    element.dataset.reveal = RevealState.Playing;
            },
            { rootMargin: READING_AREA_MARGIN },
        );
        screen.observe(element);
        readingArea.observe(element);
        return () => {
            screen.disconnect();
            readingArea.disconnect();
            delete element.dataset.reveal;
        };
    }, [title]);
}
