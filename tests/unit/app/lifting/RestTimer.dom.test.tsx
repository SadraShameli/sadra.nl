import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RestTimer } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/RestTimer';

const NOW = new Date('2026-10-02T12:00:00Z');

describe('RestTimer', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onClose = vi.fn();
    const vibrate = vi.fn();

    beforeEach(() => {
        vi.useFakeTimers({ now: NOW });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('navigator', { vibrate });
        onClose.mockReset();
        vibrate.mockReset();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <RestTimer
                    onClose={onClose}
                    rest={{ seconds: 90, startedAt: NOW.getTime() }}
                />,
            );
        });
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    function wait(milliseconds: number) {
        act(() => {
            vi.advanceTimersByTime(milliseconds);
        });
    }

    function time(): null | string | undefined {
        return container.querySelector('[role="timer"]')?.textContent;
    }

    function bar(): null | string | undefined {
        return container
            .querySelector('[role="progressbar"]')
            ?.getAttribute('aria-valuenow');
    }

    it('counts down beside the target while its bar empties', () => {
        expect(container.textContent).toContain('Rest, target 1:30');
        expect(time()).toBe('1:30');
        expect(bar()).toBe('100');
        wait(45_000);
        expect(time()).toBe('0:45');
        expect(bar()).toBe('50');
        expect(vibrate).not.toHaveBeenCalled();
    });

    it('buzzes once when the rest is over, says how long ago and closes after five seconds', () => {
        wait(90_000);
        expect(vibrate).toHaveBeenCalledOnce();
        expect(onClose).not.toHaveBeenCalled();
        wait(3000);
        expect(container.textContent).toContain('Rest is over, 0:03 too long');
        wait(2500);
        expect(onClose).toHaveBeenCalledOnce();
        expect(vibrate).toHaveBeenCalledOnce();
    });

    it('can be skipped', () => {
        act(() => container.querySelector('button')?.click());
        expect(onClose).toHaveBeenCalledOnce();
    });
});
