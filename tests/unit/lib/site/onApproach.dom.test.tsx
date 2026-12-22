import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { onApproach } from '~/lib/site/onApproach';

const MARGINS = { early: '500px', latest: '0px' };
const REST_MS = 200;

const observers = new Map<string, (isIntersecting: boolean) => void>();

class FakeObserver {
    disconnect = vi.fn();
    observe = vi.fn();

    constructor(
        callback: (entries: { isIntersecting: boolean }[]) => void,
        { rootMargin }: { rootMargin: string },
    ) {
        observers.set(rootMargin, (isIntersecting) =>
            callback([{ isIntersecting }]),
        );
    }
}

function meet(margin: string, isIntersecting: boolean): void {
    observers.get(margin)?.(isIntersecting);
}

describe('onApproach', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IntersectionObserver', FakeObserver);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('waits until the page stops scrolling', () => {
        const arrive = vi.fn();
        onApproach(document.body, MARGINS, arrive);
        meet(MARGINS.early, true);
        for (let step = 0; step < 5; step++) {
            vi.advanceTimersByTime(100);
            window.dispatchEvent(new Event('scroll'));
        }
        expect(arrive).not.toHaveBeenCalled();
        vi.advanceTimersByTime(REST_MS);
        expect(arrive).toHaveBeenCalledOnce();
    });

    it('stops waiting for a rest once the element is due', () => {
        const arrive = vi.fn();
        onApproach(document.body, MARGINS, arrive);
        meet(MARGINS.early, true);
        meet(MARGINS.latest, true);
        expect(arrive).toHaveBeenCalledOnce();
        vi.advanceTimersByTime(REST_MS);
        expect(arrive).toHaveBeenCalledOnce();
    });

    it('does nothing when the visitor turns back or leaves', () => {
        const arrive = vi.fn();
        const stop = onApproach(document.body, MARGINS, arrive);
        meet(MARGINS.early, true);
        meet(MARGINS.early, false);
        vi.advanceTimersByTime(REST_MS);
        meet(MARGINS.early, true);
        stop();
        vi.advanceTimersByTime(REST_MS);
        expect(arrive).not.toHaveBeenCalled();
    });
});
