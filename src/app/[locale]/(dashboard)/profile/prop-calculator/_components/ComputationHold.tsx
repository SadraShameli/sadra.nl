'use client';

import { createContext, type ReactNode, use } from 'react';

import { useIsPagePending } from '~/components/PendingPage';

const IsComputationHeld = createContext(false);

export function ComputationHold({
    children,
    isHeld,
}: {
    readonly children: ReactNode;
    readonly isHeld: boolean;
}) {
    const isHeldAbove = use(IsComputationHeld);
    return (
        <IsComputationHeld value={isHeld || isHeldAbove}>
            {children}
        </IsComputationHeld>
    );
}

export function useIsComputationHeld(): boolean {
    const isPagePending = useIsPagePending();
    return use(IsComputationHeld) || isPagePending;
}
