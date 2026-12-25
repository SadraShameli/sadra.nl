'use client';

import { type ReactNode } from 'react';

import { ComputationHold } from './ComputationHold';
import { ToolRulebookStatus, useToolRulebook } from './useToolRulebook';

export function RulebookHold({ children }: { readonly children: ReactNode }) {
    const { status } = useToolRulebook();
    return (
        <ComputationHold isHeld={status === ToolRulebookStatus.Loading}>
            {children}
        </ComputationHold>
    );
}
