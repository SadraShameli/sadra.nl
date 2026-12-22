'use client';

import 'lenis/dist/lenis.css';

import type Lenis from 'lenis';

import { type ReactNode, useEffect, useState } from 'react';

import { PageGlide } from '~/components/pageGlide';
import { PageScrollbar } from '~/components/PageScrollbar';
import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { hasFinePointer } from '~/lib/site/finePointer';

const CATCH_UP = 0.1;
const INTERRUPTIONS = ['keydown', 'pointerdown'] as const;
const LOCKED_PAGE_ATTRIBUTE = 'data-scroll-locked';

export function SmoothScroll({ children }: { readonly children: ReactNode }) {
    const isStill = useIsReducedMotion();
    const [glide, setGlide] = useState<Lenis | null>(null);

    useEffect(() => {
        if (isStill || !hasFinePointer()) return;
        const lifetime = new AbortController();
        const { signal } = lifetime;
        const start = async () => {
            const lenis = await openGlide(signal);
            if (!signal.aborted) setGlide(lenis);
        };
        void start();
        return () => {
            lifetime.abort();
            setGlide(null);
        };
    }, [isStill]);

    return (
        <PageGlide value={glide}>
            {children}
            <PageScrollbar />
        </PageGlide>
    );
}

async function openGlide(signal: AbortSignal): Promise<Lenis | null> {
    const { default: Glide } = await import('lenis');
    if (signal.aborted) return null;
    const lenis = new Glide({
        allowNestedScroll: true,
        autoRaf: true,
        lerp: CATCH_UP,
        stopInertiaOnNavigate: true,
        virtualScroll: () => !document.body.hasAttribute(LOCKED_PAGE_ATTRIBUTE),
    });
    for (const type of INTERRUPTIONS)
        window.addEventListener(type, () => lenis.reset(), {
            capture: true,
            signal,
        });
    signal.addEventListener('abort', () => lenis.destroy());
    return lenis;
}
