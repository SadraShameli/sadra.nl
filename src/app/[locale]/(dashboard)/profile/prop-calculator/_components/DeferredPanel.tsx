'use client';

import { type ReactNode, useRef } from 'react';

import { useIsNearViewport } from '~/components/useIsNearViewport';

import { ComputationHold } from './ComputationHold';
import { PRINT_READY_AFTER_MS } from './printReady';

const NEAR_PX = 300;

export function DeferredPanel({ children }: { readonly children: ReactNode }) {
    const container = useRef<HTMLDivElement>(null);
    const isNear = useIsNearViewport(container, {
        idleAfterMs: PRINT_READY_AFTER_MS,
        margin: NEAR_PX,
    });
    return (
        <div className="min-w-0" ref={container}>
            <ComputationHold isHeld={!isNear}>{children}</ComputationHold>
        </div>
    );
}
