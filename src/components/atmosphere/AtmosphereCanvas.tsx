'use client';

import { useTheme } from 'next-themes';
import { useEffect, useRef } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { atmosphereFloor } from '~/lib/site/atmosphere/AtmosphereFloor';
import {
    AtmosphereRenderer,
    AtmosphereUnavailableError,
} from '~/lib/site/atmosphere/AtmosphereRenderer';
import { ColorMode, parseColorMode } from '~/lib/theme';

const POINTER_EASE = 0.045;
const STILL_SECONDS = 12;
const LOOK: Readonly<
    Record<ColorMode, { readonly ink: number; readonly strength: number }>
> = {
    [ColorMode.Dark]: { ink: 1, strength: 0.85 },
    [ColorMode.Light]: { ink: 0, strength: 0.42 },
};

export function AtmosphereCanvas() {
    const reference = useRef<HTMLCanvasElement>(null);
    const colorMode = parseColorMode(useTheme().resolvedTheme);
    const isStill = useIsReducedMotion();

    useEffect(() => {
        const canvas = reference.current;
        const gl = canvas?.getContext('webgl2', {
            antialias: false,
            powerPreference: 'low-power',
        });
        if (!canvas || !gl) return;
        const lifetime = new AbortController();
        const { signal } = lifetime;
        const aim = { x: 0, y: 0 };
        const pointer = { x: 0, y: 0 };
        let request = 0;
        let renderer: AtmosphereRenderer;
        try {
            renderer = new AtmosphereRenderer(canvas, gl);
        } catch (error) {
            if (!(error instanceof AtmosphereUnavailableError)) throw error;
            console.warn(error.message);
            return;
        }

        const draw = (milliseconds: number) => {
            pointer.x += (aim.x - pointer.x) * POINTER_EASE;
            pointer.y += (aim.y - pointer.y) * POINTER_EASE;
            renderer.draw({
                ...LOOK[colorMode],
                floor: atmosphereFloor(),
                pointer: [pointer.x, pointer.y],
                scroll: window.scrollY / window.innerHeight,
                seconds: isStill ? STILL_SECONDS : milliseconds / 1000,
                terrain: terrainShare(),
            });
        };
        const loop = (milliseconds: number) => {
            draw(milliseconds);
            request = requestAnimationFrame(loop);
        };
        const restart = () => {
            cancelAnimationFrame(request);
            if (document.hidden) return;
            request = requestAnimationFrame(isStill ? draw : loop);
        };

        window.addEventListener(
            'pointermove',
            (event) => {
                if (event.pointerType !== 'mouse') return;
                aim.x = (event.clientX / window.innerWidth) * 2 - 1;
                aim.y = (event.clientY / window.innerHeight) * 2 - 1;
            },
            { passive: true, signal },
        );
        document.addEventListener('visibilitychange', restart, { signal });
        if (isStill) {
            window.addEventListener('resize', restart, { signal });
            window.addEventListener('scroll', restart, {
                passive: true,
                signal,
            });
        }
        restart();
        return () => {
            lifetime.abort();
            cancelAnimationFrame(request);
            renderer.dispose();
        };
    }, [colorMode, isStill]);

    return <canvas className="absolute inset-0 size-full" ref={reference} />;
}

function terrainShare(): number {
    const { innerHeight, scrollY } = window;
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    const nearest = Math.min(scrollY, left) / (innerHeight * 0.7);
    return Math.max(0, 1 - nearest);
}
