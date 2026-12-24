'use client';

import { useSearchParams } from 'next/navigation';
import { type ReactNode } from 'react';

import { useIsPagePending } from '~/components/PendingPage';

const NO_SEARCH = '';

interface ToolSearchProperties {
    readonly children: (search: string) => ReactNode;
}

export function ToolSearch({ children }: ToolSearchProperties) {
    return useIsPagePending() ? (
        children(NO_SEARCH)
    ) : (
        <LinkedToolSearch>{children}</LinkedToolSearch>
    );
}

function LinkedToolSearch({ children }: ToolSearchProperties) {
    return children(useSearchParams().toString());
}
