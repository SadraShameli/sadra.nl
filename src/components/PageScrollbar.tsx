'use client';

import type Lenis from 'lenis';

import { useMotionValueEvent, useScroll } from 'framer-motion';
import {
    type PointerEvent as ReactPointerEvent,
    useCallback,
    useEffect,
    useRef,
} from 'react';

import { ScrollbarTrack } from '~/lib/site/ScrollbarTrack';

export function PageScrollbar({ glide }: { readonly glide: Lenis | null }) {
    const bar = useRef<HTMLDivElement>(null);
    const thumb = useRef<HTMLDivElement>(null);
    const track = useRef<null | ScrollbarTrack>(null);
    const grip = useRef<null | number>(null);
    const { scrollY } = useScroll();

    const place = useCallback(() => {
        if (thumb.current === null || track.current === null) return;
        const offset = track.current.offsetAt(window.scrollY);
        thumb.current.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    }, []);

    useMotionValueEvent(scrollY, 'change', place);

    useEffect(() => {
        const [rail, handle] = [bar.current, thumb.current];
        if (rail === null || handle === null) return;
        const measure = () => {
            const { clientHeight, scrollHeight } = document.documentElement;
            const measured = new ScrollbarTrack(
                rail.clientHeight,
                clientHeight,
                scrollHeight,
            );
            track.current = measured;
            rail.dataset.needed = String(measured.isNeeded);
            handle.style.height = `${measured.thumb.toFixed(2)}px`;
            place();
        };
        const size = new ResizeObserver(measure);
        size.observe(document.documentElement);
        size.observe(rail);
        return () => size.disconnect();
    }, [place]);

    const scrollToPointer = (clientY: number) => {
        if (
            bar.current === null ||
            track.current === null ||
            grip.current === null
        )
            return;
        const { top } = bar.current.getBoundingClientRect();
        const target = track.current.scrollAt(clientY - top - grip.current);
        if (glide === null)
            window.scrollTo({ behavior: 'instant', top: target });
        else glide.scrollTo(target);
    };

    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 || thumb.current === null) return;
        const { bottom, height, top } = thumb.current.getBoundingClientRect();
        const isOnThumb = event.clientY >= top && event.clientY <= bottom;
        grip.current = isOnThumb ? event.clientY - top : height / 2;
        event.currentTarget.setPointerCapture(event.pointerId);
        if (!isOnThumb) scrollToPointer(event.clientY);
    };

    const release = () => {
        grip.current = null;
    };

    return (
        <div
            aria-hidden
            className="page-scrollbar"
            onPointerCancel={release}
            onPointerDown={onPointerDown}
            onPointerMove={(event) => scrollToPointer(event.clientY)}
            onPointerUp={release}
            ref={bar}
        >
            <div className="page-scrollbar__thumb" ref={thumb} />
        </div>
    );
}
