'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

const covers = new Set<symbol>();

export function useCoverAtmosphere(): void {
    useLayoutEffect(() => {
        const cover = Symbol('atmosphere cover');
        covers.add(cover);
        notify();
        return () => {
            covers.delete(cover);
            notify();
        };
    }, []);
}

export function useIsAtmosphereCovered(): boolean {
    return useSyncExternalStore(subscribe, isCovered, isCoveredOnServer);
}

function isCovered(): boolean {
    return covers.size > 0;
}

function isCoveredOnServer(): boolean {
    return false;
}

function notify(): void {
    for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
