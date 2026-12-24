'use client';

import { type ReactNode } from 'react';

import { PendingPage } from '~/components/PendingPage';

import { PendingCalculatorProvider } from './CalculatorProvider';

export function PendingCalculator({
    children,
}: {
    readonly children: ReactNode;
}) {
    return (
        <PendingPage>
            <PendingCalculatorProvider>{children}</PendingCalculatorProvider>
        </PendingPage>
    );
}
