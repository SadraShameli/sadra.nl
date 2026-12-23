'use client';

import {
    animate,
    useMotionValue,
    useMotionValueEvent,
    useScroll,
    useSpring,
} from 'framer-motion';
import { type RefObject, useCallback, useEffect, useRef } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { photoDrift } from '~/lib/site/photoDrift';
import { TurningScroll } from '~/lib/site/TurningScroll';

import {
    canFollowScroll,
    followScroll,
    type PlacedPhoto,
} from './followScroll';

const GLIDE = { damping: 20, restDelta: 0.05, stiffness: 100 };
const THROW_TIME_MS = 420;
const THROW_POWER = 0.5;
const THROW_STOPPERS = ['keydown', 'pointerdown', 'wheel'] as const;

export function usePhotoStrip(
    track: RefObject<HTMLElement | null>,
    view: RefObject<HTMLElement | null>,
    row: RefObject<HTMLElement | null>,
): void {
    const isStill = useIsReducedMotion();
    const { scrollY } = useScroll();
    const placed = useRef<null | readonly PlacedPhoto[]>(null);
    const hand = useMotionValue(0);
    const glide = useSpring(0, GLIDE);

    const slide = useCallback(
        (shift: number) => {
            const strip = row.current;
            if (strip === null || placed.current === null) return;
            const width = document.documentElement.clientWidth;
            strip.style.transform = `translate3d(${(-shift).toFixed(2)}px, 0, 0)`;
            for (const { center, photo } of placed.current)
                photo.style.setProperty(
                    '--photo-drift',
                    `${photoDrift(center - shift, width).toFixed(3)}%`,
                );
        },
        [row],
    );

    const follow = useCallback((): null | number => {
        const [section, pinned] = [track.current, view.current];
        if (
            section === null ||
            pinned === null ||
            placed.current === null ||
            canFollowScroll()
        )
            return null;
        const { bottom, top } = section.getBoundingClientRect();
        const reach = window.innerHeight;
        if (top > reach * 2 || bottom < -reach) return null;
        const height = pinned.offsetHeight;
        const turn = new TurningScroll(
            section.offsetHeight - height,
            document.documentElement.clientWidth,
            height,
        );
        pinned.style.transform = `translate3d(0, ${turn.settle(-top).toFixed(2)}px, 0)`;
        return turn.sideways(-top);
    }, [track, view]);

    useMotionValueEvent(glide, 'change', slide);
    useMotionValueEvent(scrollY, 'change', () => {
        const shift = follow();
        if (shift !== null) glide.set(shift);
    });

    useEffect(() => {
        const strip = row.current;
        if (strip === null) return;
        let stopFollowing: (() => void) | null = null;
        const measure = () => {
            stopFollowing?.();
            stopFollowing = null;
            if (isStill || !isPinned(strip)) {
                placed.current = null;
                view.current?.style.removeProperty('transform');
                release(strip);
                return;
            }
            placed.current = photos(strip).map((photo) => ({
                center: photo.offsetLeft + photo.offsetWidth / 2,
                photo,
            }));
            const [section, pinned] = [track.current, view.current];
            if (section !== null && pinned !== null && canFollowScroll()) {
                stopFollowing = followScroll({
                    photos: placed.current,
                    pinned,
                    section,
                    strip,
                });
                return;
            }
            const shift = follow() ?? glide.get();
            glide.jump(shift);
            slide(shift);
        };
        const resize = new ResizeObserver(measure);
        resize.observe(strip);

        const listening = new AbortController();
        const { signal } = listening;
        let isHeld = false;
        let coast: null | ReturnType<typeof animate> = null;
        const stopCoasting = () => {
            coast?.stop();
            coast = null;
        };
        for (const type of THROW_STOPPERS)
            window.addEventListener(type, stopCoasting, {
                capture: true,
                passive: true,
                signal,
            });

        strip.addEventListener(
            'pointerdown',
            (event) => {
                if (event.button !== 0 || placed.current === null) return;
                isHeld = true;
                hand.jump(event.clientX);
                strip.setPointerCapture(event.pointerId);
            },
            { signal },
        );
        strip.addEventListener(
            'pointermove',
            (event) => {
                if (!isHeld) return;
                scrollPage(hand.get() - event.clientX);
                hand.set(event.clientX);
            },
            { signal },
        );
        strip.addEventListener(
            'pointerup',
            () => {
                if (!isHeld) return;
                isHeld = false;
                const section = track.current;
                if (section !== null)
                    coast = throwPage(section, -hand.getVelocity());
            },
            { signal },
        );
        strip.addEventListener(
            'pointercancel',
            () => {
                isHeld = false;
            },
            { signal },
        );
        strip.addEventListener(
            'wheel',
            (event) => {
                const isSideways =
                    Math.abs(event.deltaX) > Math.abs(event.deltaY);
                if (!isSideways || placed.current === null) return;
                event.preventDefault();
                event.stopPropagation();
                scrollPage(event.deltaX);
            },
            { passive: false, signal },
        );
        return () => {
            resize.disconnect();
            stopFollowing?.();
            stopCoasting();
            listening.abort();
        };
    }, [follow, glide, hand, isStill, row, slide, track, view]);
}

function isPinned(strip: HTMLElement): boolean {
    return getComputedStyle(strip).overflowX !== 'auto';
}

function photos(strip: HTMLElement): HTMLElement[] {
    return [...strip.querySelectorAll<HTMLElement>('.photo-strip__photo')];
}

function release(strip: HTMLElement): void {
    strip.style.removeProperty('transform');
    for (const photo of photos(strip))
        photo.style.removeProperty('--photo-drift');
}

function scrollPage(distance: number): void {
    window.scrollBy({ behavior: 'instant', top: distance });
}

function throwPage(
    section: HTMLElement,
    velocity: number,
): null | ReturnType<typeof animate> {
    if (velocity === 0) return null;
    const start = window.scrollY + section.getBoundingClientRect().top;
    const end = start + section.offsetHeight - window.innerHeight;
    const [highest, lowest] = [
        Math.min(start, window.scrollY),
        Math.max(end, window.scrollY),
    ];
    return animate(window.scrollY, [window.scrollY], {
        modifyTarget: (target) => Math.min(lowest, Math.max(highest, target)),
        onUpdate: (top) => window.scrollTo({ behavior: 'instant', top }),
        power: THROW_POWER,
        timeConstant: THROW_TIME_MS,
        type: 'inertia',
        velocity,
    });
}
