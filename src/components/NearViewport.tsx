'use client';

import { type ReactNode, Suspense, useEffect, useRef, useState } from 'react';

import { onApproach } from '~/lib/site/onApproach';

export function NearViewport({
    children,
    early,
    fallback,
    margin = 800,
}: {
    readonly children: ReactNode;
    readonly early?: number;
    readonly fallback: ReactNode;
    readonly margin?: number;
}) {
    const container = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const element = container.current;
        if (!element || ready) return;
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
        revealTarget();
        window.addEventListener('beforeprint', reveal);
        window.addEventListener('hashchange', revealTarget);
        window.addEventListener('keydown', keyboard);
        return () => {
            stopWaiting();
            window.removeEventListener('beforeprint', reveal);
            window.removeEventListener('hashchange', revealTarget);
            window.removeEventListener('keydown', keyboard);
        };
    }, [early, margin, ready]);
    return (
        <div className="min-w-0" ref={container}>
            {ready ? (
                <Suspense fallback={fallback}>{children}</Suspense>
            ) : (
                fallback
            )}
        </div>
    );
}
