import { useSyncExternalStore } from 'react';

const TOP_BAR_MARGIN = '-56px 0px 0px 0px';

const listeners = new Set<() => void>();
const passedTitles = new Set<Element>();

export function useIsPageTitlePassed(): boolean {
    return useSyncExternalStore(subscribe, isAnyTitlePassed, isPassedAtStart);
}

export function watchPageTitle(title: Element): () => void {
    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry !== undefined) setPassed(title, isAboveScreen(entry));
        },
        { rootMargin: TOP_BAR_MARGIN },
    );
    observer.observe(title);
    return () => {
        observer.disconnect();
        setPassed(title, false);
    };
}

function isAboveScreen({
    boundingClientRect,
    isIntersecting,
}: IntersectionObserverEntry): boolean {
    return (
        !isIntersecting &&
        boundingClientRect.height > 0 &&
        boundingClientRect.top < window.innerHeight
    );
}

function isAnyTitlePassed(): boolean {
    return passedTitles.size > 0;
}

function isPassedAtStart(): boolean {
    return false;
}

function setPassed(title: Element, isPassed: boolean): void {
    if (isPassed) passedTitles.add(title);
    else passedTitles.delete(title);
    for (const notify of listeners) notify();
}

function subscribe(notify: () => void): () => void {
    listeners.add(notify);
    return () => listeners.delete(notify);
}
