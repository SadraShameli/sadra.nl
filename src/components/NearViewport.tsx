'use client';

import { type ReactNode, Suspense, useRef } from 'react';

import {
    type NearViewportOptions,
    useIsNearViewport,
} from './useIsNearViewport';

export function NearViewport({
    children,
    early,
    fallback,
    idleAfterMs,
    margin,
}: Pick<NearViewportOptions, 'early' | 'idleAfterMs' | 'margin'> & {
    readonly children: ReactNode;
    readonly fallback: ReactNode;
}) {
    const container = useRef<HTMLDivElement>(null);
    const ready = useIsNearViewport(container, {
        early,
        idleAfterMs,
        margin,
    });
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
