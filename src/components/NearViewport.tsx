'use client';

import { type ReactNode, Suspense, useEffect, useRef, useState } from 'react';

export function NearViewport({
    children,
    fallback,
    margin = 800,
}: {
    readonly children: ReactNode;
    readonly fallback: ReactNode;
    readonly margin?: number;
}) {
    const container = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const element = container.current;
        if (!element) return;
        if (typeof IntersectionObserver === 'undefined') {
            setReady(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting) {
                    return;
                }

                observer.disconnect();
                setReady(true);
            },
            { rootMargin: `${margin}px 0px` },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [margin]);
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
