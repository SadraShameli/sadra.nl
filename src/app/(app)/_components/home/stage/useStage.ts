'use client';

import { type MotionValue } from 'framer-motion';
import { type RefObject, useEffect, useState } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import {
    type StageOptions,
    type StagePalette,
    type StageScene,
} from '~/lib/site/stage';
import { PreparationLine } from '~/lib/site/stage/PreparationLine';

const COMPACT_VIEWPORT_QUERY = '(max-width: 767px)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const NEAR_STAGE_MARGIN = '150% 0px';
const AWAKE_MARGIN = '75% 0px';
const SETTLED_PAGE_MS = 1500;
const FEW_CORES = 4;
const OVERHANG_VARIABLE = '--stage-overhang';

const LINE = new PreparationLine();

export enum StageStatus {
    Loading = 'loading',
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export type StageLoader = () => Promise<
    (options: StageOptions) => Promise<StageScene>
>;

export function useStage(
    canvasReference: RefObject<HTMLCanvasElement | null>,
    load: StageLoader,
    progress: MotionValue<number>,
): StageStatus {
    const isReducedMotion = useIsReducedMotion();
    const [status, setStatus] = useState(StageStatus.Loading);

    useEffect(() => {
        const canvas = canvasReference.current;
        if (canvas === null) return;
        const cleanups: (() => void)[] = [];
        const lifetime = new AbortController();
        const { signal } = lifetime;

        const open = async () => {
            const [stage, createScene] = await Promise.all([
                import('~/lib/site/stage'),
                load(),
            ]);
            signal.throwIfAborted();
            const root = document.documentElement;
            const readPalette = () => stage.readStagePalette(root);
            const isCompact =
                window.matchMedia(COMPACT_VIEWPORT_QUERY).matches ||
                navigator.hardwareConcurrency <= FEW_CORES;
            const scene = await createScene({
                canvas,
                motion: isReducedMotion
                    ? stage.StageMotion.Still
                    : stage.StageMotion.Full,
                palette: readPalette(),
                quality: isCompact
                    ? stage.StageQuality.Compact
                    : stage.StageQuality.Full,
            });
            if (signal.aborted) {
                scene.dispose();
                return;
            }
            const onContextLost = (event: Event) => {
                event.preventDefault();
                scene.stop();
                setStatus(StageStatus.Unavailable);
            };
            canvas.addEventListener('webglcontextlost', onContextLost);
            cleanups.push(
                () => scene.dispose(),
                ...connect(canvas, scene, progress, readPalette),
                () =>
                    canvas.removeEventListener(
                        'webglcontextlost',
                        onContextLost,
                    ),
            );
            setStatus(StageStatus.Ready);
        };

        const openOrFallBack = async () => {
            try {
                await open();
            } catch (error) {
                if (signal.aborted) return;
                console.warn('The 3D stage could not start:', error);
                setStatus(StageStatus.Unavailable);
            }
        };

        const settled = setTimeout(
            () => LINE.join(openOrFallBack),
            SETTLED_PAGE_MS,
        );
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting) return;
                observer.disconnect();
                clearTimeout(settled);
                LINE.hurry(openOrFallBack);
            },
            { rootMargin: NEAR_STAGE_MARGIN },
        );
        observer.observe(canvas);

        return () => {
            lifetime.abort();
            clearTimeout(settled);
            LINE.leave(openOrFallBack);
            observer.disconnect();
            runAll(cleanups);
        };
    }, [canvasReference, isReducedMotion, load, progress]);

    return status;
}

function connect(
    canvas: HTMLCanvasElement,
    scene: StageScene,
    progress: MotionValue<number>,
    readPalette: () => StagePalette,
): (() => void)[] {
    let isInView = false;
    const updatePlayback = () => {
        if (isInView && !document.hidden) scene.start();
        else scene.stop();
    };
    const visibility = new IntersectionObserver(([entry]) => {
        isInView = entry?.isIntersecting ?? false;
        updatePlayback();
    });
    visibility.observe(canvas);
    document.addEventListener('visibilitychange', updatePlayback);

    const size = new ResizeObserver(() =>
        scene.resize(
            canvas.clientWidth,
            canvas.clientHeight,
            readOverhang(canvas),
        ),
    );
    const nearby = new IntersectionObserver(
        ([entry]) => {
            if (entry?.isIntersecting) {
                size.observe(canvas);
                return;
            }
            size.disconnect();
            scene.rest();
        },
        { rootMargin: AWAKE_MARGIN },
    );
    nearby.observe(canvas);

    const theme = new MutationObserver(() => scene.setPalette(readPalette()));
    theme.observe(document.documentElement, { attributeFilter: ['class'] });

    scene.setProgress(progress.get());
    const stopProgress = progress.on('change', (value) =>
        scene.setProgress(value),
    );

    const onPointerMove = (event: PointerEvent) =>
        scene.setPointer(
            (event.clientX / window.innerWidth) * 2 - 1,
            1 - (event.clientY / window.innerHeight) * 2,
        );
    const hasFinePointer = window.matchMedia(FINE_POINTER_QUERY).matches;
    if (hasFinePointer)
        window.addEventListener('pointermove', onPointerMove, {
            passive: true,
        });

    return [
        () => visibility.disconnect(),
        () => document.removeEventListener('visibilitychange', updatePlayback),
        () => nearby.disconnect(),
        () => size.disconnect(),
        () => theme.disconnect(),
        stopProgress,
        () => window.removeEventListener('pointermove', onPointerMove),
    ];
}

function readOverhang(canvas: HTMLCanvasElement): number {
    const overhang = Number(
        getComputedStyle(canvas)
            .getPropertyValue(OVERHANG_VARIABLE)
            .replace('px', ''),
    );
    return Number.isNaN(overhang) ? 0 : overhang;
}

function runAll(cleanups: (() => void)[]): void {
    for (const cleanup of cleanups.toReversed()) cleanup();
    cleanups.length = 0;
}
