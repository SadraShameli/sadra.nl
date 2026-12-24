import {
    type AccountState,
    type FundedCycleTracker,
    type LiveAccountState,
    type LivePlan,
    type Plan,
    type TradingPhase,
} from '~/lib/prop-calculator/core';

import { type AccountPendingPayoutCounts } from './AccountSnapshotInput';
import { type Assumption } from './Assumption';

export enum ReconstructedLiveKind {
    Live = 'live',
}

export interface DashboardFloorMismatch {
    readonly engineFloor: number;
    readonly enteredFloor: number;
}

export type ReconstructedAccount =
    ReconstructedFundedOrEvalAccount | ReconstructedLiveAccount;

export interface ReconstructedFundedOrEvalAccount {
    readonly assumptions: readonly Assumption[];
    readonly atSnapshot?: ReconstructedFundedOrEvalAccount;
    readonly contractLimit: null | number;
    readonly cushion: number;
    readonly dashboardFloorMismatch?: DashboardFloorMismatch | null;
    readonly fundedTracker: FundedCycleTracker | null;
    readonly kind: TradingPhase.Eval | TradingPhase.Funded;
    readonly microContractLimit?: null | number;
    readonly otherAccountsPendingPayoutCount: number;
    readonly pendingPayoutCount: number;
    readonly pendingPayouts?: number;
    readonly personalMaxRiskPerTrade?: null | number;
    readonly plan: Plan;
    readonly resolvedDailyLossLimit: null | number;
    readonly state: AccountState;
}

export interface ReconstructedLiveAccount {
    readonly assumptions: readonly Assumption[];
    readonly atSnapshot?: ReconstructedLiveAccount;
    readonly cushion: null | number;
    readonly dashboardFloorMismatch?: DashboardFloorMismatch | null;
    readonly kind: ReconstructedLiveKind.Live;
    readonly livePlan: LivePlan | null;
    readonly pendingPayouts?: number;
    readonly personalMaxRiskPerTrade?: null | number;
    readonly plan: Plan;
    readonly state: LiveAccountState | null;
}

export function pendingPayoutCountsOf(
    account: ReconstructedFundedOrEvalAccount,
): AccountPendingPayoutCounts {
    return {
        otherAccountsPendingPayoutCount:
            account.otherAccountsPendingPayoutCount,
        pendingPayoutCount: account.pendingPayoutCount,
    };
}
