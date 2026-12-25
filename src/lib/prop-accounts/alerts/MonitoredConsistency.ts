import {
    AccountStateKind,
    type ConsistencyStatus,
    ConsistencyStatusKind,
    evalConsistencyStatus,
    fundedConsistencyStatus,
} from '~/lib/prop-accounts/metrics';
import { TradingPhase } from '~/lib/prop-calculator';
import {
    type ReconstructedFundedOrEvalAccount,
    ReconstructedLiveKind,
} from '~/lib/prop-calculator/advisor';

import { isActive, type MonitoredAccount } from './AlertContext';

export type EvaluatedConsistencyStatus = Extract<
    ConsistencyStatus,
    { kind: ConsistencyStatusKind.Evaluated }
>;

export interface MonitoredConsistency {
    readonly reconstructed: ReconstructedFundedOrEvalAccount;
    readonly status: EvaluatedConsistencyStatus;
}

export function monitoredConsistencyOf(
    monitored: MonitoredAccount,
): MonitoredConsistency | null {
    if (!isActive(monitored)) return null;
    const state = monitored.accountState;
    if (state?.kind !== AccountStateKind.Reconstructed) return null;
    const { reconstructed } = state.latest;
    if (reconstructed.kind === ReconstructedLiveKind.Live) return null;
    const status = consistencyStatusOf(reconstructed);
    return status?.kind === ConsistencyStatusKind.Evaluated
        ? { reconstructed, status }
        : null;
}

function consistencyStatusOf(
    account: ReconstructedFundedOrEvalAccount,
): ConsistencyStatus | null {
    switch (account.kind) {
        case TradingPhase.Eval: {
            return evalConsistencyStatus(
                account.plan,
                account.state.bestDayProfit,
                account.plan.accountProfit(account.state),
            );
        }
        case TradingPhase.Funded: {
            if (account.fundedTracker === null) return null;
            const tracker = account.fundedTracker;
            const cycleProfit =
                account.state.balance - tracker.lastPayoutBalance;
            return fundedConsistencyStatus(
                account.plan,
                tracker.payoutsIssued,
                tracker.cycleBestDayProfit,
                cycleProfit,
            );
        }
    }
}
