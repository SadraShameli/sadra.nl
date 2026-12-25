'use client';

import { useTheme } from 'next-themes';
import { type CSSProperties, useEffect, useRef } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { FrameLoop } from '~/lib/site/atmosphere/FrameLoop';
import {
    HORIZON_RADIUS_SHARE,
    HorizonRenderer,
} from '~/lib/site/atmosphere/HorizonRenderer';
import { openPointRenderer } from '~/lib/site/atmosphere/openPointRenderer';
import { ColorMode, parseColorMode } from '~/lib/theme';

const STILL_SECONDS = 0;
const LOOK: Readonly<
    Record<ColorMode, { readonly ink: number; readonly strength: number }>
> = {
    [ColorMode.Dark]: { ink: 1, strength: 1 },
    [ColorMode.Light]: { ink: 0, strength: 0.8 },
};

export function Horizon() {
    const reference = useRef<HTMLCanvasElement>(null);
    const colorMode = parseColorMode(useTheme().resolvedTheme);
    const isStill = useIsReducedMotion();

    useEffect(() => {
        const canvas = reference.current;
        const renderer = openPointRenderer(
            canvas,
            (surface, gl) => new HorizonRenderer(surface, gl),
        );
        if (canvas === null || renderer === null) return;
        const frames = new FrameLoop(
            (seconds) => renderer.draw({ ...LOOK[colorMode], seconds }),
            isStill ? STILL_SECONDS : null,
        );
        const visibility = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting) frames.start();
            else frames.stop();
        });
        visibility.observe(canvas);
        const resize = new ResizeObserver(() => frames.refresh());
        resize.observe(canvas);
        return () => {
            visibility.disconnect();
            resize.disconnect();
            frames.stop();
            renderer.dispose();
        };
    }, [colorMode, isStill]);

    return (
        <div
            aria-hidden
            className="horizon"
            style={{ '--horizon-share': HORIZON_RADIUS_SHARE } as CSSProperties}
        >
            <div className="horizon__glow" />
            <div className="horizon__disc" />
            <canvas className="horizon__dots" ref={reference} />
            <div className="horizon__hush" />
            <div className="horizon__rim" />
        </div>
    );
}
