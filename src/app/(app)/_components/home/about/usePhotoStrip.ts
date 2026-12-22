'use client';

import { useMotionValueEvent, useScroll } from 'framer-motion';
import { type RefObject, useCallback, useEffect, useRef } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { photoDrift } from '~/lib/site/photoDrift';
import { TurningScroll } from '~/lib/site/TurningScroll';

export function usePhotoStrip(
    track: RefObject<HTMLElement | null>,
    view: RefObject<HTMLElement | null>,
    row: RefObject<HTMLElement | null>,
): void {
    const isStill = useIsReducedMotion();
    const { scrollY } = useScroll();
    const dragFrom = useRef<null | number>(null);

    const place = useCallback(() => {
        const [section, pinned, strip] = [
            track.current,
            view.current,
            row.current,
        ];
        if (section === null || pinned === null || strip === null) return;
        if (isStill || !isPinned(strip)) {
            pinned.style.removeProperty('transform');
            release(strip);
            return;
        }
        const { bottom, top } = section.getBoundingClientRect();
        const reach = window.innerHeight;
        if (top > reach * 2 || bottom < -reach) return;
        const height = pinned.offsetHeight;
        const width = document.documentElement.clientWidth;
        const turn = new TurningScroll(
            section.offsetHeight - height,
            width,
            height,
        );
        const scrolled = -top;
        const slide = slideOf(strip, turn.sideways(scrolled), width);
        pinned.style.transform = `translate3d(0, ${turn.settle(scrolled).toFixed(2)}px, 0)`;
        slide();
    }, [isStill, row, track, view]);

    useMotionValueEvent(scrollY, 'change', place);

    useEffect(() => {
        const strip = row.current;
        if (strip === null) return;
        const resize = new ResizeObserver(place);
        resize.observe(strip);

        const canDrive = () => !isStill && isPinned(strip);
        const onDown = (event: PointerEvent) => {
            if (event.button !== 0 || !canDrive()) return;
            dragFrom.current = event.clientX;
            strip.setPointerCapture(event.pointerId);
        };
        const onMove = (event: PointerEvent) => {
            if (dragFrom.current === null) return;
            scrollPage(dragFrom.current - event.clientX);
            dragFrom.current = event.clientX;
        };
        const onEnd = () => {
            dragFrom.current = null;
        };
        const onWheel = (event: WheelEvent) => {
            const isSideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
            if (!isSideways || !canDrive()) return;
            event.preventDefault();
            scrollPage(event.deltaX);
        };
        strip.addEventListener('pointerdown', onDown);
        strip.addEventListener('pointermove', onMove);
        strip.addEventListener('pointerup', onEnd);
        strip.addEventListener('pointercancel', onEnd);
        strip.addEventListener('wheel', onWheel, { passive: false });
        return () => {
            resize.disconnect();
            strip.removeEventListener('pointerdown', onDown);
            strip.removeEventListener('pointermove', onMove);
            strip.removeEventListener('pointerup', onEnd);
            strip.removeEventListener('pointercancel', onEnd);
            strip.removeEventListener('wheel', onWheel);
        };
    }, [isStill, place, row]);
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

function slideOf(strip: HTMLElement, shift: number, view: number): () => void {
    const drifts = photos(strip).map((photo) => ({
        drift: photoDrift(
            photo.offsetLeft + photo.offsetWidth / 2 - shift,
            view,
        ),
        photo,
    }));
    return () => {
        strip.style.transform = `translate3d(${(-shift).toFixed(2)}px, 0, 0)`;
        for (const { drift, photo } of drifts)
            photo.style.setProperty('--photo-drift', `${drift.toFixed(3)}%`);
    };
}
