import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PageTitle } from '~/components/PageTitle';
import { useIsPageTitlePassed } from '~/components/pageTitleStore';

const observed = new Map<Element, IntersectionObserverCallback>();

class ObserverDouble {
    private readonly callback: IntersectionObserverCallback;

    constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
    }

    disconnect(): void {
        for (const [title, callback] of observed)
            if (callback === this.callback) observed.delete(title);
    }

    observe(title: Element): void {
        observed.set(title, this.callback);
    }
}

function Bar() {
    return <nav>{useIsPageTitlePassed() ? 'passed' : 'in view'}</nav>;
}

function scrollTo(isIntersecting: boolean, height = 30): void {
    act(() => {
        for (const callback of observed.values())
            callback(
                [
                    {
                        boundingClientRect: { height, top: -40 },
                        isIntersecting,
                    } as IntersectionObserverEntry,
                ],
                new IntersectionObserver(vi.fn()),
            );
    });
}

describe('the title of a page and the top bar', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('IntersectionObserver', ObserverDouble);
        container = document.createElement('div');
        root = createRoot(container);
        act(() => {
            root.render(
                <>
                    <Bar />
                    <PageTitle>Ledger</PageTitle>
                </>,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        vi.unstubAllGlobals();
    });

    function bar(): null | string | undefined {
        return container.querySelector('nav')?.textContent;
    }

    it('tells the bar only after the title has scrolled away', () => {
        expect(bar()).toBe('in view');
        scrollTo(false);
        expect(bar()).toBe('passed');
        scrollTo(true);
        expect(bar()).toBe('in view');
    });

    it('does not count a title that is not drawn', () => {
        scrollTo(false, 0);
        expect(bar()).toBe('in view');
    });

    it('forgets the title of a page that is left', () => {
        scrollTo(false);
        act(() => {
            root.render(<Bar />);
        });
        expect(bar()).toBe('in view');
    });
});
