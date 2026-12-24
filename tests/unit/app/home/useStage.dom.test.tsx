import { useMotionValue } from 'framer-motion';
import { act, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type StageLoader,
    useStage,
} from '~/app/[locale]/(app)/_components/home/stage/useStage';
import { type Stage } from '~/lib/site/stage/StageOptions';
import { ColorMode } from '~/lib/theme';

class QuietObserver {
    disconnect = vi.fn();
    observe = vi.fn();
}

class SeenAtOnce {
    disconnect = vi.fn();

    constructor(
        private readonly callback: (
            entries: { isIntersecting: boolean }[],
        ) => void,
    ) {}

    observe(): void {
        this.callback([{ isIntersecting: true }]);
    }
}

function createStage(): Stage {
    return {
        dispose: vi.fn(),
        resize: vi.fn(),
        rest: vi.fn(),
        setPointer: vi.fn(),
        setProgress: vi.fn(),
        setTokens: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
    };
}

function Scene({ load }: { readonly load: StageLoader }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const { canvasKey, status } = useStage(canvas, load, useMotionValue(0));
    return (
        <>
            <canvas key={canvasKey} ref={canvas} />
            <output>{status}</output>
        </>
    );
}

describe('useStage', () => {
    let container: HTMLDivElement;
    let root: Root;

    function openScene() {
        const { promise, resolve } = Promise.withResolvers<Stage>();
        const load = vi.fn<StageLoader>(() => promise);
        act(() => {
            root.render(<Scene load={load} />);
        });
        const lose = () => load.mock.calls[0]?.[0].onLost();
        return { load, lose, resolve };
    }

    function status(): null | string | undefined {
        return container.querySelector('output')?.textContent;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('IntersectionObserver', SeenAtOnce);
        vi.stubGlobal('ResizeObserver', QuietObserver);
        vi.stubGlobal('matchMedia', () => ({
            addEventListener: vi.fn(),
            matches: false,
            removeEventListener: vi.fn(),
        }));
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        document.documentElement.classList.remove(ColorMode.Dark);
        vi.unstubAllGlobals();
    });

    it('repaints a stage when the theme changed while it was loading', async () => {
        const { load, resolve } = openScene();
        expect(load.mock.calls[0]?.[0].tokens.mode).toBe(ColorMode.Light);
        document.documentElement.classList.add(ColorMode.Dark);
        const stage = createStage();
        await act(async () => resolve(stage));
        expect(stage.setTokens).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ mode: ColorMode.Dark }),
        );
    });

    it('leaves the colours alone when the theme stayed the same', async () => {
        const { resolve } = openScene();
        const stage = createStage();
        await act(async () => resolve(stage));
        expect(stage.setTokens).not.toHaveBeenCalled();
        expect(status()).toBe('ready');
    });

    it('cleans up a lost stage and shows the fallback', async () => {
        const { lose, resolve } = openScene();
        const stage = createStage();
        await act(async () => resolve(stage));
        act(lose);
        expect(stage.dispose).toHaveBeenCalledOnce();
        expect(status()).toBe('unavailable');
    });

    it('stops waiting for a stage when the visitor leaves the page', async () => {
        const { load, resolve } = openScene();
        act(() => {
            root.render(null);
        });
        expect(load.mock.calls[0]?.[1].aborted).toBe(true);
        const stage = createStage();
        await act(async () => resolve(stage));
        expect(stage.dispose).toHaveBeenCalledOnce();
    });
});
