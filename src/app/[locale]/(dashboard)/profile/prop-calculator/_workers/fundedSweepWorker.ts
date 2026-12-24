/// <reference lib="webworker" />

import {
    fundedOptimizerSweep,
    fundedSweepPlan,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/fundedOptimizerModel';
import { describeSimulationFailure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/simulationFailure';
import {
    WorkerTaskEventKind,
    type WorkerTaskMessage,
    type WorkerTaskRequest,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import { errorText } from '~/lib/i18n/ErrorText';

import {
    type FundedSweepProgress,
    type FundedSweepRequest,
    type FundedSweepResult,
} from './fundedSweepWorkerMessages';

type FundedSweepMessage = WorkerTaskMessage<
    FundedSweepProgress,
    FundedSweepResult
>;

export function runFundedSweepTask(
    { request, runId }: WorkerTaskRequest<FundedSweepRequest>,
    post: (message: FundedSweepMessage) => void,
): void {
    try {
        const plan = fundedSweepPlan(request);
        if (plan === null) {
            post({
                kind: WorkerTaskEventKind.Failed,
                reason: errorText('propTools.worker.planNotFound', {
                    firm: request.firmId,
                    serial: request.planSerial,
                    worker: 'fundedSweepWorker',
                }),
                runId,
            });
            return;
        }
        const result = fundedOptimizerSweep(plan, request, (progress) => {
            post({ kind: WorkerTaskEventKind.Progress, progress, runId });
        });
        post({ kind: WorkerTaskEventKind.Done, result, runId });
    } catch (error) {
        post({
            kind: WorkerTaskEventKind.Failed,
            reason: describeSimulationFailure(error),
            runId,
        });
    }
}

if (typeof self !== 'undefined' && 'addEventListener' in self) {
    self.addEventListener(
        'message',
        (event: MessageEvent<WorkerTaskRequest<FundedSweepRequest>>) => {
            runFundedSweepTask(event.data, (message) => {
                self.postMessage(message);
            });
        },
    );
}
