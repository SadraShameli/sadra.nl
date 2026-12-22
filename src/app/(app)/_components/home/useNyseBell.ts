'use client';

import { type RefObject, useCallback, useSyncExternalStore } from 'react';

import { NyseBell } from '~/lib/site/NyseBell';

const SECOND_MS = 1000;

export function useNyseBell(
    target: RefObject<HTMLElement | null>,
): null | NyseBell {
    const subscribeToSeconds = useCallback(
        (onTick: () => void) => {
            const element = target.current;
            let timer: ReturnType<typeof setInterval> | undefined;
            const stop = () => {
                clearInterval(timer);
                timer = undefined;
            };
            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (!entry?.isIntersecting) {
                        stop();
                        return;
                    }
                    if (timer !== undefined) {
                        return;
                    }

                    onTick();
                    timer = setInterval(onTick, SECOND_MS);
                },
                { rootMargin: '160px' },
            );
            if (element) observer.observe(element);
            return () => {
                stop();
                observer.disconnect();
            };
        },
        [target],
    );
    const second = useSyncExternalStore(
        subscribeToSeconds,
        currentSecond,
        noSecondDuringPrerender,
    );
    return second === null ? null : new NyseBell(new Date(second * SECOND_MS));
}

function currentSecond(): number {
    return Math.floor(Date.now() / SECOND_MS);
}

function noSecondDuringPrerender(): null {
    return null;
}
