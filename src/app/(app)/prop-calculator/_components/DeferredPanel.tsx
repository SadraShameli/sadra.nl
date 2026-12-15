'use client';

import { type ReactNode } from 'react';

import { NearViewport } from '~/components/NearViewport';

import { PanelSkeleton } from './PanelSkeleton';

export function DeferredPanel({ children }: { readonly children: ReactNode }) {
    return (
        <NearViewport fallback={<PanelSkeleton />} margin={300}>
            {children}
        </NearViewport>
    );
}
