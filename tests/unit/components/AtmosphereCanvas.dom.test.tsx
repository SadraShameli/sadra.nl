import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthStage } from '~/app/[locale]/(auth)/_components/AuthStage';
import { DashboardFrame } from '~/app/[locale]/(dashboard)/_components/DashboardFrame';
import { AtmosphereCanvas } from '~/components/atmosphere/AtmosphereCanvas';

const renderer = vi.hoisted(() => ({ dispose: vi.fn(), draw: vi.fn() }));

vi.mock('~/lib/site/atmosphere/openPointRenderer', () => ({
    openPointRenderer: () => renderer,
}));
vi.mock('~/lib/site/atmosphere/AtmosphereFloor', () => ({
    atmosphereFloor: () => 0,
}));

const FRAME_MS = 16;

describe('the animated background', () => {
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers();
        vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) =>
            setTimeout(() => draw(0), FRAME_MS),
        );
        vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    function framesOn(page: ReactNode): number {
        act(() => {
            root.render(
                <>
                    <AtmosphereCanvas />
                    {page}
                </>,
            );
        });
        renderer.draw.mockClear();
        act(() => {
            vi.advanceTimersByTime(FRAME_MS * 10);
        });
        return renderer.draw.mock.calls.length;
    }

    it('draws every frame on a public page and none where a page covers it', () => {
        expect(framesOn(<p>Home</p>)).toBeGreaterThan(8);
        expect(framesOn(<AuthStage>Log in</AuthStage>)).toBe(0);
        expect(framesOn(<DashboardFrame>Overview</DashboardFrame>)).toBe(0);
        expect(framesOn(<p>Home</p>)).toBeGreaterThan(8);
    });
});
