'use client';

import { useCallback } from 'react';

import {
    ToolsWorkerPhase,
    type ToolsWorkerState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type BankrollAttemptOutcomes,
    type BankrollPlanVariantInputs,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { stableJson } from '~/lib/stableJson';

import { bankrollAttemptOutcomesRequest } from './bankrollModel';
import { useToolsRequest } from './useToolsRequest';

export interface BankrollAttempts {
    readonly outcomes: BankrollAttemptOutcomes | null;
    readonly state: ToolsWorkerState;
}

export function useBankrollAttempts(
    variant: BankrollPlanVariantInputs,
): BankrollAttempts {
    const buildRequest = useCallback(
        (runId: number) => bankrollAttemptOutcomesRequest(variant, runId),
        [variant],
    );
    const { state } = useToolsRequest(stableJson({ variant }), buildRequest);
    return {
        outcomes:
            state.phase === ToolsWorkerPhase.Succeeded &&
            state.result.kind === ToolsResponseKind.AttemptOutcomes
                ? state.result.outcomes
                : null,
        state,
    };
}
