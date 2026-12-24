/// <reference lib="webworker" />

import {
    planPayoutOutlook,
    reconstructPayoutPlannerAccount,
} from '~/app/(app)/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import {
    WorkerTaskEventKind,
    type WorkerTaskMessage,
    type WorkerTaskRequest,
} from '~/app/(app)/prop-calculator/_components/workerTaskState';
import { type Dollars, dollars } from '~/lib/prop-calculator';
import {
    AdviceSource,
    runPayoutSizeSweep,
} from '~/lib/prop-calculator/advisor';

import {
    payoutOutlookPlan,
    type PayoutOutlookRequest,
    type PayoutOutlookResult,
    payoutSweepPlan,
    type PayoutSweepRequest,
    type PayoutSweepResult,
} from './payoutSweepWorkerMessages';

type PayoutWorkerRequest = PayoutOutlookRequest | PayoutSweepRequest;

function fail(runId: number, reason: string): void {
    const message: WorkerTaskMessage<never, never> = {
        kind: WorkerTaskEventKind.Failed,
        reason,
        runId,
    };
    self.postMessage(message);
}

function isPayoutOutlookRequest(
    request: PayoutWorkerRequest,
): request is PayoutOutlookRequest {
    return 'isEligible' in request;
}

function optionalDollars(amount: null | number): Dollars | null {
    return amount === null ? null : dollars(amount);
}

function runOutlook(request: PayoutOutlookRequest): PayoutOutlookResult {
    const plan = payoutOutlookPlan(request);
    if (plan === null) {
        throw new Error(
            `payoutSweepWorker: no plan for firm "${request.firmId}" serial "${request.planSerial}"`,
        );
    }
    const { account } = reconstructPayoutPlannerAccount({
        asOf: request.asOf,
        balance: dollars(request.balance),
        balanceAtLastPayout: optionalDollars(request.balanceAtLastPayout),
        cycleBestDayProfit: optionalDollars(request.cycleBestDayProfit),
        firstFundedTradeOn: request.firstFundedTradeOn,
        floorAtLastPayout: optionalDollars(request.floorAtLastPayout),
        lastPayoutOn: request.lastPayoutOn,
        payoutsTaken: request.payoutsTaken,
        peak: optionalDollars(request.peak),
        plan,
        qualifyingDaysSinceLastPayout: request.qualifyingDaysSinceLastPayout,
        requestSize: dollars(request.requestSize),
        rulebook: request.spec.rulebook,
    });
    return planPayoutOutlook({
        account,
        isEligible: request.isEligible,
        spec: request.spec,
    });
}

function runSweep(request: PayoutSweepRequest): PayoutSweepResult {
    const plan = payoutSweepPlan(request);
    if (plan === null) {
        throw new Error(
            `payoutSweepWorker: no plan for firm "${request.firmId}" serial "${request.planSerial}"`,
        );
    }
    return runPayoutSizeSweep(plan, {
        comparesDocumentedSize: true,
        personalOverrideRequest: request.personalOverrideRequest ?? null,
        source: AdviceSource.PayoutSizeSweep,
        spec: request.spec,
    });
}

self.addEventListener(
    'message',
    (event: MessageEvent<WorkerTaskRequest<PayoutWorkerRequest>>) => {
        const { request, runId } = event.data;
        try {
            type PayoutWorkerResult = PayoutOutlookResult | PayoutSweepResult;
            const result: PayoutWorkerResult = isPayoutOutlookRequest(request)
                ? runOutlook(request)
                : runSweep(request);
            const message: WorkerTaskMessage<never, PayoutWorkerResult> = {
                kind: WorkerTaskEventKind.Done,
                result,
                runId,
            };
            self.postMessage(message);
        } catch (error) {
            fail(runId, error instanceof Error ? error.message : String(error));
        }
    },
);
