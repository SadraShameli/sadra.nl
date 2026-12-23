'use client';

import { useMotionValueEvent, useScroll } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
    type PointerEvent as ReactPointerEvent,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

import { useGlideTo } from '~/components/pageGlide';
import { PageMark, usePageMark } from '~/components/usePageMark';
import { HOME_SECTIONS, homeSection } from '~/lib/site/homeSections';
import { SectionTrack } from '~/lib/site/SectionTrack';

const DRAG_FROM_PX = 4;
const PAGE_TOP = 'top';
const STOPS = [PAGE_TOP, ...HOME_SECTIONS.map(({ id }) => id)] as const;

type RailStop = (typeof STOPS)[number];

export function SectionRail() {
    usePageMark(PageMark.SectionRail);
    const t = useTranslations('navigation');
    const list = useRef<HTMLDivElement>(null);
    const track = useRef<null | SectionTrack>(null);
    const pressedAt = useRef<null | number>(null);
    const [current, setCurrent] = useState(0);
    const [isHeld, setIsHeld] = useState(false);
    const glideTo = useGlideTo();
    const { scrollY } = useScroll();

    const fill = useCallback(() => {
        if (list.current === null || track.current === null) return;
        const scrolled = window.scrollY;
        for (const [index, line] of linesOf(list.current).entries())
            line.style.setProperty(
                '--filled',
                track.current.shareOf(index, scrolled).toFixed(4),
            );
        setCurrent(track.current.currentAt(scrolled));
    }, []);

    useMotionValueEvent(scrollY, 'change', fill);

    useEffect(() => {
        const page = document.documentElement;
        const size = new ResizeObserver(() => {
            track.current = new SectionTrack(
                STOPS.map((stop) => landingOf(stop)),
                page.scrollHeight - page.clientHeight,
            );
            fill();
        });
        size.observe(page);
        return () => size.disconnect();
    }, [fill]);

    const slideTo = (pointerY: number) => {
        if (list.current === null || track.current === null) return;
        const boxes = linesOf(list.current).map((line) =>
            line.getBoundingClientRect(),
        );
        const section = Math.max(
            0,
            boxes.findLastIndex(({ top }) => top <= pointerY),
        );
        const box = boxes[section];
        if (box === undefined) return;
        glideTo(
            track.current.scrollAt(section, (pointerY - box.top) / box.height),
        );
    };

    const onPointerDown = (event: ReactPointerEvent) => {
        if (event.button === 0) pressedAt.current = event.clientY;
    };

    const onPointerMove = (event: ReactPointerEvent) => {
        if (pressedAt.current === null) return;
        const moved = Math.abs(event.clientY - pressedAt.current);
        if (!isHeld && moved < DRAG_FROM_PX) return;
        if (!isHeld) {
            event.currentTarget.setPointerCapture(event.pointerId);
            setIsHeld(true);
        }
        slideTo(event.clientY);
    };

    const release = () => {
        pressedAt.current = null;
        setIsHeld(false);
    };

    return (
        <nav
            aria-label={t('page.sections')}
            className="section-rail"
            data-held={isHeld}
        >
            <div
                className="section-rail__list"
                onLostPointerCapture={release}
                onPointerCancel={release}
                onPointerDown={onPointerDown}
                onPointerLeave={isHeld ? undefined : release}
                onPointerMove={onPointerMove}
                onPointerUp={release}
                ref={list}
            >
                {STOPS.map((stop, index) => (
                    <RailLink
                        isCurrent={current === index}
                        key={stop}
                        stop={stop}
                    />
                ))}
            </div>
        </nav>
    );
}

function landingOf(stop: RailStop): number {
    const section = document.querySelector(`#${CSS.escape(stop)}`);
    if (section === null) return 0;
    const margin = Number(
        getComputedStyle(section).scrollMarginTop.replace('px', ''),
    );
    return section.getBoundingClientRect().top + window.scrollY - margin;
}

function linesOf(list: HTMLElement): HTMLElement[] {
    return [...list.querySelectorAll<HTMLElement>('.section-rail__line')];
}

function RailLink({
    isCurrent,
    stop,
}: {
    readonly isCurrent: boolean;
    readonly stop: RailStop;
}) {
    const t = useTranslations('navigation');
    return (
        <a
            aria-current={isCurrent ? 'location' : undefined}
            className="section-rail__link"
            draggable={false}
            href={`#${stop}`}
        >
            <span className="section-rail__label type-small">
                {t(
                    stop === PAGE_TOP
                        ? 'menu.home'
                        : homeSection(stop).labelKey,
                )}
            </span>
            <span aria-hidden className="section-rail__column">
                <span className="section-rail__line" />
                <span className="section-rail__tick" />
            </span>
        </a>
    );
}
