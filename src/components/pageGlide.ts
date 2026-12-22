'use client';

import type Lenis from 'lenis';

import { createContext, useCallback, useContext } from 'react';

export const PageGlide = createContext<Lenis | null>(null);

export function useGlideTo(): (top: number) => void {
    const glide = useContext(PageGlide);
    return useCallback(
        (top) => {
            if (glide === null) window.scrollTo({ behavior: 'instant', top });
            else glide.scrollTo(top);
        },
        [glide],
    );
}
