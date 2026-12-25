import { type RefObject, useEffect, useState } from 'react';

import { onApproach } from '~/lib/site/onApproach';

export interface NearViewportOptions {
    readonly early?: number;
    readonly idleAfterMs?: number;
    readonly isWaiting?: boolean;
    readonly margin?: number;
}

const USUAL_MARGIN_PX = 800;

export function useIsNearViewport(
    container: RefObject<HTMLElement | null>,
    {
        early,
        idleAfterMs,
        isWaiting = true,
        margin = USUAL_MARGIN_PX,
    }: NearViewportOptions = {},
): boolean {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const element = container.current;
        if (!element || !isWaiting || ready) return;
        if (typeof IntersectionObserver === 'undefined') {
            setReady(true);
            return;
        }
        const reveal = () => setReady(true);
        const keyboard = (event: KeyboardEvent) => {
            if (
                event.key === 'Tab' ||
                ((event.ctrlKey || event.metaKey) &&
                    ['f', 'p'].includes(event.key.toLowerCase()))
            )
                reveal();
        };
        const revealTarget = () => {
            const target = document.querySelector(':target');
            if (
                target &&
                (element.contains(target) || target.contains(element))
            )
                reveal();
        };
        const stopWaiting = onApproach(
            element,
            {
                early: `${early ?? margin}px 0px`,
                latest: `${margin}px 0px`,
            },
            reveal,
        );
        const idle =
            idleAfterMs === undefined
                ? undefined
                : setTimeout(reveal, idleAfterMs);
        revealTarget();
        window.addEventListener('beforeprint', reveal);
        window.addEventListener('hashchange', revealTarget);
        window.addEventListener('keydown', keyboard);
        return () => {
            stopWaiting();
            clearTimeout(idle);
            window.removeEventListener('beforeprint', reveal);
            window.removeEventListener('hashchange', revealTarget);
            window.removeEventListener('keydown', keyboard);
        };
    }, [container, early, idleAfterMs, isWaiting, margin, ready]);
    return ready;
}
