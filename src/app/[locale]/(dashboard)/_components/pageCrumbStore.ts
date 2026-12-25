import { useSyncExternalStore } from 'react';

import { type AppRoute } from '~/lib/i18n/AppRoute';

export interface CrumbParent {
    readonly href: AppRoute;
    readonly name: string;
}

export interface PublishedCrumb {
    readonly name: string;
    readonly parent: CrumbParent | null;
}

const listeners = new Set<() => void>();
const shared: { crumb: null | PublishedCrumb } = { crumb: null };

export function publishCrumb(crumb: PublishedCrumb): () => void {
    setCrumb(crumb);
    return () => {
        if (shared.crumb === crumb) setCrumb(null);
    };
}

export function usePublishedCrumb(): null | PublishedCrumb {
    return useSyncExternalStore(subscribe, readCrumb, readNoCrumb);
}

function readCrumb(): null | PublishedCrumb {
    return shared.crumb;
}

function readNoCrumb(): null {
    return null;
}

function setCrumb(crumb: null | PublishedCrumb): void {
    shared.crumb = crumb;
    for (const notify of listeners) notify();
}

function subscribe(notify: () => void): () => void {
    listeners.add(notify);
    return () => listeners.delete(notify);
}
