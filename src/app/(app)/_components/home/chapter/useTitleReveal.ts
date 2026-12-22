'use client';

import { cancelFrame, frame, type MotionValue } from 'framer-motion';
import { type RefObject, useEffect } from 'react';

import { isReducedMotionPreferred } from '~/components/useIsReducedMotion';

import { RevealState } from './useReveal';

const READING_AREA_MARGIN = '-8% 0px -28% 0px';
const READABLE_OPACITY = 0.35;

interface FadingText {
    readonly share: MotionValue<number>;
    readonly text: RefObject<HTMLElement | null>;
}

export function useTitleReveal(
    title: RefObject<HTMLElement | null>,
    { share, text }: Partial<FadingText> = {},
): void {
    useEffect(() => {
        const element = title.current;
        if (element === null || isReducedMotionPreferred()) return;
        let isInReadingArea = false;
        const followText = () => {
            const opacity = opacityOf(text?.current);
            if (opacity === 0) element.dataset.reveal = RevealState.Armed;
            else if (
                isInReadingArea &&
                opacity >= READABLE_OPACITY &&
                element.dataset.reveal === RevealState.Armed
            )
                element.dataset.reveal = RevealState.Playing;
        };
        const screen = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting === false)
                element.dataset.reveal = RevealState.Armed;
        });
        const readingArea = new IntersectionObserver(
            ([entry]) => {
                isInReadingArea = entry?.isIntersecting === true;
                followText();
            },
            { rootMargin: READING_AREA_MARGIN },
        );
        screen.observe(element);
        readingArea.observe(element);
        const stopFollowing = share?.on('change', () =>
            frame.postRender(followText),
        );
        return () => {
            stopFollowing?.();
            cancelFrame(followText);
            screen.disconnect();
            readingArea.disconnect();
            if (element.dataset.reveal === RevealState.Armed)
                delete element.dataset.reveal;
        };
    }, [share, text, title]);
}

function opacityOf(element: HTMLElement | null | undefined): number {
    return element ? Number(getComputedStyle(element).opacity) : 1;
}
