import { useSyncExternalStore } from 'react';

const NO_QUERY = '';

const listeners = new Set<() => void>();
const shared = { query: NO_QUERY };

export function forgetCalculatorQuery(): void {
    publishCalculatorQuery(NO_QUERY);
}

export function publishCalculatorQuery(query: string): void {
    if (query === shared.query) return;
    shared.query = query;
    for (const notify of listeners) notify();
}

export function useCalculatorQuery(): string {
    return useSyncExternalStore(subscribe, readQuery, readNoQuery);
}

function readNoQuery(): string {
    return NO_QUERY;
}

function readQuery(): string {
    return shared.query;
}

function subscribe(notify: () => void): () => void {
    listeners.add(notify);
    return () => listeners.delete(notify);
}
