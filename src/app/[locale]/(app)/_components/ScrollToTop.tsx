'use client';

import { ArrowUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import {
    CLEARANCE_PX,
    isScrollToTopVisible,
    KEPT_CLEAR_SELECTOR,
} from '~/app/[locale]/(app)/_components/scrollToTopVisibility';
import { Button } from '~/components/ui/button';
import { cn } from '~/lib/utilities';

const FOOTER_SELECTOR = 'footer';

export default function ScrollToTop() {
    const t = useTranslations('navigation');
    const [isVisible, setIsVisible] = useState(false);
    const buttonReference = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        let frame = 0;
        let lastScrollY = window.scrollY;
        let isScrollingUp = false;
        const update = () => {
            frame = 0;
            const button = buttonReference.current;
            if (button === null) return;
            const { scrollY } = window;
            if (scrollY !== lastScrollY) isScrollingUp = scrollY < lastScrollY;
            lastScrollY = scrollY;
            setIsVisible(
                isScrollToTopVisible({
                    footerTop:
                        document
                            .querySelector(FOOTER_SELECTOR)
                            ?.getBoundingClientRect().top ?? null,
                    isOverKeptClear: isOverKeptClear(button),
                    isScrollingUp,
                    scrollY,
                    viewportHeight: window.innerHeight,
                }),
            );
        };
        const schedule = () => {
            if (frame === 0) frame = window.requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            if (frame !== 0) window.cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <Button
            aria-label={t('page.toTop')}
            className={cn(
                'app-scroll',
                'fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 size-12 md:right-10 md:bottom-10 md:size-14',
                'btn-transition ease-in-out hover:scale-110',
                isVisible
                    ? 'translate-y-0 opacity-100'
                    : 'pointer-events-none translate-y-3 opacity-0',
            )}
            data-state={isVisible ? 'visible' : 'hidden'}
            onClick={() => window.scrollTo({ behavior: 'smooth', top: 0 })}
            ref={buttonReference}
            size="icon-tap"
            type="button"
            variant="glass"
        >
            <ArrowUp aria-hidden className="size-5" strokeWidth={1.6} />
        </Button>
    );
}

function isOverKeptClear(button: HTMLElement): boolean {
    const rect = button.getBoundingClientRect();
    const columns = [
        rect.left - CLEARANCE_PX,
        (rect.left + rect.right) / 2,
        rect.right + CLEARANCE_PX,
    ];
    const rows = [
        rect.top - CLEARANCE_PX,
        (rect.top + rect.bottom) / 2,
        rect.bottom + CLEARANCE_PX,
    ];
    const probes = columns.flatMap((x) => rows.map((y) => [x, y] as const));
    return probes.some(([x, y]) =>
        document
            .elementsFromPoint(x, y)
            .some(
                (element) =>
                    !button.contains(element) &&
                    element.closest(KEPT_CLEAR_SELECTOR) !== null,
            ),
    );
}
