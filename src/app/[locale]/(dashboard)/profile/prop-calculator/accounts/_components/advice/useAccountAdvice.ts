'use client';

import { useMemo } from 'react';

import { ComputationId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import {
    type CachedWorkerTask,
    useCachedWorkerTask,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCachedWorkerTask';
import { WorkerTaskPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import {
    type AdvisorRequestFailed,
    AdvisorRequestOutcomeKind,
    type AdvisorValueRequest,
    type AdvisorValueResult,
    type AdvisorValueSlot,
    advisorWorkerCacheKey,
    type AdvisorWorkerRequest,
    type AdvisorWorkerResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/advisorWorkerMessages';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { type TranslateErrorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import { type FirmId, type PlanOptIns } from '~/lib/prop-calculator';
import {
    type Advice,
    AdviceStalenessKind,
    type EngineOptimumRunnerResult,
    type SizingAdvisor,
} from '~/lib/prop-calculator/advisor';

export enum AccountAdvicePhase {
    Loading = 'loading',
    Ready = 'ready',
}

export enum AdviceValuesPhase {
    Failed = 'failed',
    Idle = 'idle',
    Loading = 'loading',
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export enum OptimaPhase {
    Failed = 'failed',
    Loading = 'loading',
    Ready = 'ready',
}

export type AccountAdviceState =
    | {
          readonly advice: Advice;
          readonly failedOptima: readonly AdvisorRequestFailed[];
          readonly optima: OptimaState;
          readonly phase: AccountAdvicePhase.Ready;
          readonly values: AdviceValuesState;
      }
    | { readonly phase: AccountAdvicePhase.Loading };

export type AdviceValuesState =
    | {
          readonly phase: AdviceValuesPhase.Failed;
          readonly reason: string;
          readonly retry: () => void;
      }
    | { readonly phase: AdviceValuesPhase.Idle }
    | { readonly phase: AdviceValuesPhase.Loading }
    | {
          readonly phase: AdviceValuesPhase.Ready;
          readonly result: AdvisorValueResult;
      }
    | {
          readonly phase: AdviceValuesPhase.Unavailable;
          readonly reason: string;
      };

export type OptimaState =
    | {
          readonly phase: OptimaPhase.Failed;
          readonly reason: string;
          readonly retry: () => void;
      }
    | { readonly phase: OptimaPhase.Loading }
    | { readonly phase: OptimaPhase.Ready };

export interface UseAccountAdviceInput {
    readonly advisor: SizingAdvisor;
    readonly firmId: FirmId;
    readonly optIns: PlanOptIns;
    readonly planSerial: string;
    readonly values?: AdvisorValueRequest | null;
    readonly valuesUnavailableReason?: null | string;
}

const IDLE_VALUES: AdviceValuesState = { phase: AdviceValuesPhase.Idle };

const LOADING: AccountAdviceState = { phase: AccountAdvicePhase.Loading };

const LOADING_OPTIMA: OptimaState = { phase: OptimaPhase.Loading };

const LOADING_VALUES: AdviceValuesState = { phase: AdviceValuesPhase.Loading };

const READY_OPTIMA: OptimaState = { phase: OptimaPhase.Ready };

export function useAccountAdvice(
    input: null | UseAccountAdviceInput,
): AccountAdviceState {
    const text = useText('propAccountDetail');
    const { writeError } = text;
    const advisor = input?.advisor;
    const firmId = input?.firmId;
    const optIns = input?.optIns;
    const planSerial = input?.planSerial;
    const isStale = advisor?.staleness().kind === AdviceStalenessKind.Stale;
    const values =
        isStale || advisor?.isSuspended() === true
            ? null
            : (input?.values ?? null);
    const valuesUnavailableReason = input?.valuesUnavailableReason ?? null;
    const requests = useMemo(
        () => (isStale ? [] : advisor?.optimumRequests()),
        [advisor, isStale],
    );
    const engineJob = useMemo(() => {
        if (
            firmId === undefined ||
            optIns === undefined ||
            planSerial === undefined ||
            !requests?.length
        ) {
            return null;
        }
        const request: AdvisorWorkerRequest = {
            firmId,
            optIns,
            planSerial,
            requests,
        };
        return { key: advisorWorkerCacheKey(request), request };
    }, [firmId, optIns, planSerial, requests]);
    const valueJob = useMemo(() => {
        if (
            firmId === undefined ||
            optIns === undefined ||
            planSerial === undefined ||
            values === null
        ) {
            return null;
        }
        const request: AdvisorWorkerRequest = {
            firmId,
            optIns,
            planSerial,
            requests: [],
            values,
        };
        return { key: advisorWorkerCacheKey(request), request };
    }, [firmId, optIns, planSerial, values]);
    const engineTask = useCachedWorkerTask<
        ComputationId.Advice,
        AdvisorWorkerRequest
    >({
        createWorker: createAdvisorWorker,
        id: ComputationId.Advice,
        job: engineJob,
    });
    const valueTask = useCachedWorkerTask<
        ComputationId.Advice,
        AdvisorWorkerRequest
    >({
        createWorker: createAdvisorWorker,
        id: ComputationId.Advice,
        job: valueJob,
    });
    const outcome =
        engineTask.state.phase === WorkerTaskPhase.Done
            ? engineTask.state.result
            : null;
    const valuesState: AdviceValuesState =
        valuesUnavailableReason === null
            ? adviceValuesStateOf(text, valueJob !== null, valueTask)
            : {
                  phase: AdviceValuesPhase.Unavailable,
                  reason: writeError(valuesUnavailableReason),
              };
    const ready = useMemo(() => {
        if (advisor === undefined) return null;
        if (outcome === null) {
            return { advice: advisor.assemble([]), failedOptima: [] };
        }
        return {
            advice: advisor.assemble(engineOptimumResultsOf(outcome)),
            failedOptima: failedOptimaOf(writeError, outcome),
        };
    }, [advisor, outcome, writeError]);

    if (ready === null) return LOADING;
    return {
        ...ready,
        optima:
            requests?.length === 0
                ? READY_OPTIMA
                : optimaStateOf(writeError, engineTask),
        phase: AccountAdvicePhase.Ready,
        values: valuesState,
    };
}

function adviceValuesStateOf(
    { t, writeError }: AccountDetailText,
    isRequested: boolean,
    task: CachedWorkerTask<never, AdvisorWorkerResult>,
): AdviceValuesState {
    if (!isRequested) return IDLE_VALUES;
    switch (task.state.phase) {
        case WorkerTaskPhase.Cancelled:
        case WorkerTaskPhase.Idle:
        case WorkerTaskPhase.Running: {
            return LOADING_VALUES;
        }
        case WorkerTaskPhase.Done: {
            const { values } = task.state.result;
            return values === undefined
                ? {
                      phase: AdviceValuesPhase.Failed,
                      reason: t('advicePanel.values.noOutcome'),
                      retry: task.retry,
                  }
                : {
                      phase: AdviceValuesPhase.Ready,
                      result: writtenValues(writeError, values),
                  };
        }
        case WorkerTaskPhase.Failed: {
            return {
                phase: AdviceValuesPhase.Failed,
                reason: writeError(task.state.reason),
                retry: task.retry,
            };
        }
    }
}

function createAdvisorWorker(): Worker {
    return new Worker(
        new URL('../../../_workers/advisorWorker.ts', import.meta.url),
        { type: 'module' },
    );
}

function engineOptimumResultsOf(
    result: AdvisorWorkerResult,
): readonly EngineOptimumRunnerResult[] {
    return result.outcomes.flatMap((outcome) =>
        outcome.kind === AdvisorRequestOutcomeKind.Succeeded
            ? [outcome.result]
            : [],
    );
}

function failedOptimaOf(
    writeError: TranslateErrorText,
    result: AdvisorWorkerResult,
): readonly AdvisorRequestFailed[] {
    return result.outcomes
        .filter((outcome) => outcome.kind === AdvisorRequestOutcomeKind.Failed)
        .map((outcome) => ({
            ...outcome,
            reason: writeError(outcome.reason),
        }));
}

function optimaStateOf(
    writeError: TranslateErrorText,
    task: CachedWorkerTask<never, AdvisorWorkerResult>,
): OptimaState {
    switch (task.state.phase) {
        case WorkerTaskPhase.Cancelled:
        case WorkerTaskPhase.Idle:
        case WorkerTaskPhase.Running: {
            return LOADING_OPTIMA;
        }
        case WorkerTaskPhase.Done: {
            return READY_OPTIMA;
        }
        case WorkerTaskPhase.Failed: {
            return {
                phase: OptimaPhase.Failed,
                reason: writeError(task.state.reason),
                retry: task.retry,
            };
        }
    }
}

function writtenSlot<T>(
    writeError: TranslateErrorText,
    slot: AdvisorValueSlot<T>,
): AdvisorValueSlot<T> {
    return slot.kind === AdvisorRequestOutcomeKind.Failed
        ? { ...slot, reason: writeError(slot.reason) }
        : slot;
}

function writtenValues(
    writeError: TranslateErrorText,
    values: AdvisorValueResult,
): AdvisorValueResult {
    return {
        candidates: writtenSlot(writeError, values.candidates),
        now: writtenSlot(writeError, values.now),
        payoutStake:
            values.payoutStake === null
                ? null
                : writtenSlot(writeError, values.payoutStake),
        swings: values.swings.map((swing) => ({
            ...swing,
            outcome: writtenSlot(writeError, swing.outcome),
        })),
    };
}
