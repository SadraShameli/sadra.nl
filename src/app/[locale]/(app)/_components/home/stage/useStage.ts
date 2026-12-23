'use client';

import { type MotionValue } from 'framer-motion';
import { type RefObject, useEffect, useState } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { hasFinePointer } from '~/lib/site/finePointer';
import { openStage } from '~/lib/site/stage/openStage';
import { PreparationLine } from '~/lib/site/stage/PreparationLine';
import {
    type Stage,
    StageMotion,
    type StageOptions,
    StageQuality,
} from '~/lib/site/stage/StageOptions';
import { type StageRecipe } from '~/lib/site/stage/StageRecipe';
import { readStageTokens } from '~/lib/site/stage/stageTokens';
import { ColorMode } from '~/lib/theme';

const COMPACT_VIEWPORT_QUERY = '(max-width: 767px)';
const NEAR_STAGE_MARGIN = '150% 0px';
const AWAKE_MARGIN = '75% 0px';
const SETTLED_PAGE_MS = 1500;
const LONGEST_PREPARATION_MS = 30_000;
const FEW_CORES = 4;
const OVERHANG_VARIABLE = '--stage-overhang';

const LINE = new PreparationLine();

export enum StageStatus {
    Loading = 'loading',
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export type StageLoader = (
    options: StageOptions<HTMLCanvasElement>,
    signal: AbortSignal,
) => Promise<Stage>;

export interface StageView {
    readonly canvasKey: number;
    readonly status: StageStatus;
}

class StageTooLateError extends Error {
    constructor() {
        super('The 3D stage was not ready in time');
        this.name = 'StageTooLateError';
    }
}

export function drawnInBackground(
    createRecipe: () => StageRecipe,
): StageLoader {
    return (options, signal) => openStage(createRecipe(), options, signal);
}

export function useStage(
    canvasReference: RefObject<HTMLCanvasElement | null>,
    load: StageLoader,
    progress: MotionValue<number>,
): StageView {
    const isReducedMotion = useIsReducedMotion();
    const [status, setStatus] = useState(StageStatus.Loading);
    const [canvasKey, setCanvasKey] = useState(0);

    useEffect(() => {
        const canvas = canvasReference.current;
        if (canvas === null) return;
        const cleanups: (() => void)[] = [];
        const lifetime = new AbortController();
        const { signal } = lifetime;
        let isSpent = false;
        const loss = new AbortController();

        const lose = () => {
            loss.abort();
            runAll(cleanups);
            if (!signal.aborted) setStatus(StageStatus.Unavailable);
        };

        const open = async () => {
            const isCompact =
                window.matchMedia(COMPACT_VIEWPORT_QUERY).matches ||
                navigator.hardwareConcurrency <= FEW_CORES;
            isSpent = true;
            const tokens = readStageTokens(document.documentElement);
            const stage = await loadInTime(
                load,
                {
                    canvas,
                    motion: isReducedMotion
                        ? StageMotion.Still
                        : StageMotion.Full,
                    onLost: lose,
                    quality: isCompact
                        ? StageQuality.Compact
                        : StageQuality.Full,
                    tokens,
                },
                AbortSignal.any([
                    signal,
                    AbortSignal.timeout(LONGEST_PREPARATION_MS),
                ]),
            );
            if (signal.aborted || loss.signal.aborted) {
                stage.dispose();
                return;
            }
            cleanups.push(
                () => stage.dispose(),
                ...connect(canvas, stage, progress, tokens.mode),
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
            if (!isSpent) return;
            setStatus(StageStatus.Loading);
            setCanvasKey((key) => key + 1);
        };
    }, [canvasKey, canvasReference, isReducedMotion, load, progress]);

    return { canvasKey, status };
}

function connect(
    canvas: HTMLCanvasElement,
    stage: Stage,
    progress: MotionValue<number>,
    paintedMode: ColorMode,
): (() => void)[] {
    let isInView = false;
    const updatePlayback = () => {
        if (isInView && !document.hidden) stage.start();
        else stage.stop();
    };
    const visibility = new IntersectionObserver(([entry]) => {
        isInView = entry?.isIntersecting ?? false;
        updatePlayback();
    });
    visibility.observe(canvas);
    document.addEventListener('visibilitychange', updatePlayback);

    const size = new ResizeObserver(() =>
        stage.resize({
            height: canvas.clientHeight,
            overhang: readOverhang(canvas),
            pixelRatio: window.devicePixelRatio,
            width: canvas.clientWidth,
        }),
    );
    const nearby = new IntersectionObserver(
        ([entry]) => {
            if (entry?.isIntersecting) {
                size.observe(canvas);
                return;
            }
            size.disconnect();
            stage.rest();
        },
        { rootMargin: AWAKE_MARGIN },
    );
    nearby.observe(canvas);

    let isDark = paintedMode === ColorMode.Dark;
    const followTheme = () => {
        if (isDark === isDarkPage()) return;
        isDark = !isDark;
        stage.setTokens(readStageTokens(document.documentElement));
    };
    followTheme();
    const theme = new MutationObserver(followTheme);
    theme.observe(document.documentElement, { attributeFilter: ['class'] });

    stage.setProgress(progress.get());
    const stopProgress = progress.on('change', (value) =>
        stage.setProgress(value),
    );

    const onPointerMove = (event: PointerEvent) =>
        stage.setPointer(
            (event.clientX / window.innerWidth) * 2 - 1,
            1 - (event.clientY / window.innerHeight) * 2,
        );
    if (hasFinePointer())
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

async function disposeLate(loading: Promise<Stage>): Promise<void> {
    const [late] = await Promise.allSettled([loading]);
    if (late.status === 'fulfilled') late.value.dispose();
}

function isDarkPage(): boolean {
    return document.documentElement.classList.contains(ColorMode.Dark);
}

async function loadInTime(
    load: StageLoader,
    options: StageOptions<HTMLCanvasElement>,
    signal: AbortSignal,
): Promise<Stage> {
    const loading = load(options, signal);
    try {
        return await Promise.race([loading, untilAborted(signal)]);
    } catch (error) {
        void disposeLate(loading);
        throw error;
    }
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

function untilAborted(signal: AbortSignal): Promise<never> {
    return new Promise((_resolve, reject) => {
        const giveUp = () => reject(new StageTooLateError());
        if (signal.aborted) giveUp();
        else signal.addEventListener('abort', giveUp, { once: true });
    });
}
