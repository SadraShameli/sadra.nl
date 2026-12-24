'use client';

import { useMemo } from 'react';

import { ComputationId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import { useCachedWorkerTask } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCachedWorkerTask';
import {
    WorkerTaskPhase,
    type WorkerTaskState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import {
    mergeOverviewProgress,
    type OverviewRequest,
    OverviewRequestGroup,
    overviewRequestsByGroup,
    overviewRequestsKey,
    type OverviewWorkerRequest,
    type OverviewWorkerResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { type ProgressCoalescing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/ProgressCoalescer';
import { useIsClient } from '~/components/useIsClient';
import { errorText } from '~/lib/i18n/ErrorText';
import { useErrorText } from '~/lib/i18n/useText';

import {
    type GroupDelivery,
    slotEngineFromGroups,
    uniformSlotEngine,
} from './engineSlot';
import { NO_OVERVIEW_ENGINE, type OverviewEngine } from './overviewModel';
import { writtenOutcome } from './writtenOutcome';

const WORKERS_UNAVAILABLE = errorText('propTools.worker.unavailable');

const OVERVIEW_PROGRESS_COALESCING: ProgressCoalescing<OverviewWorkerResult> = {
    intervalMs: 400,
    merge: mergeOverviewProgress,
};

export function useOverviewWorker(
    requests: readonly OverviewRequest[],
): OverviewEngine {
    const isClient = useIsClient();
    const hasWorkers = isClient && typeof Worker !== 'undefined';
    const groups = useMemo(() => overviewRequestsByGroup(requests), [requests]);
    const accounts = useRequestGroupTask(
        groups[OverviewRequestGroup.Accounts],
        hasWorkers,
    );
    const policy = useRequestGroupTask(
        groups[OverviewRequestGroup.Policy],
        hasWorkers,
    );
    const projection = useRequestGroupTask(
        groups[OverviewRequestGroup.Projection],
        hasWorkers,
    );
    const values = useRequestGroupTask(
        groups[OverviewRequestGroup.Values],
        hasWorkers,
    );
    const writeError = useErrorText();
    const areWorkersMissing = isClient && !hasWorkers && requests.length > 0;

    return useMemo(() => {
        if (areWorkersMissing) {
            return uniformSlotEngine(writeError(WORKERS_UNAVAILABLE));
        }
        const engine = slotEngineFromGroups({
            [OverviewRequestGroup.Accounts]: accounts,
            [OverviewRequestGroup.Policy]: policy,
            [OverviewRequestGroup.Projection]: projection,
            [OverviewRequestGroup.Values]: values,
        });
        return engine.failure === null && engine.outcomes.size === 0
            ? NO_OVERVIEW_ENGINE
            : engine;
    }, [accounts, areWorkersMissing, policy, projection, values, writeError]);
}

function createOverviewWorker(): Worker {
    return new Worker(
        new URL('../../../_workers/overviewWorker.ts', import.meta.url),
        { type: 'module' },
    );
}

function deliveredOf(
    state: WorkerTaskState<OverviewWorkerResult, OverviewWorkerResult>,
): null | OverviewWorkerResult {
    switch (state.phase) {
        case WorkerTaskPhase.Cancelled:
        case WorkerTaskPhase.Running: {
            return state.progress;
        }
        case WorkerTaskPhase.Done: {
            return state.result;
        }
        case WorkerTaskPhase.Failed:
        case WorkerTaskPhase.Idle: {
            return null;
        }
    }
}

function useRequestGroupTask(
    requests: readonly OverviewRequest[],
    hasWorkers: boolean,
): GroupDelivery {
    const job = useMemo(
        () =>
            hasWorkers && requests.length > 0
                ? { key: overviewRequestsKey(requests), request: { requests } }
                : null,
        [hasWorkers, requests],
    );
    const { state } = useCachedWorkerTask<
        ComputationId.Overview,
        OverviewWorkerRequest,
        OverviewWorkerResult
    >({
        createWorker: createOverviewWorker,
        id: ComputationId.Overview,
        job,
        progressCoalescing: OVERVIEW_PROGRESS_COALESCING,
    });
    const writeError = useErrorText();
    const received = deliveredOf(state);
    const delivered = useMemo(
        () =>
            received === null
                ? null
                : {
                      ...received,
                      outcomes: received.outcomes.map((outcome) =>
                          writtenOutcome(writeError, outcome),
                      ),
                  },
        [received, writeError],
    );
    const failure =
        state.phase === WorkerTaskPhase.Failed ? state.reason : null;
    return useMemo(() => ({ delivered, failure }), [delivered, failure]);
}
