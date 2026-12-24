import {
    AccountEventKind,
    compareText,
    type PayoutDebitFields,
    payoutsDebitedGrossBetween,
    usdCentsToDollars,
} from '~/lib/prop-accounts/core';
import {
    type ReconstructedAccount,
    type ReconstructedFundedOrEvalAccount,
    ReconstructedLiveKind,
} from '~/lib/prop-calculator/advisor';
import { payoutDebitDayOf } from '~/lib/prop-calculator/firms';

export enum PerformanceComparabilityKind {
    Comparable = 'comparable',
    NotComparable = 'not-comparable',
}

export enum PerformanceIncomparabilityReason {
    FundedReset = 'funded-reset',
    LiveNotModeled = 'live-not-modeled',
    NoPreviousSnapshot = 'no-previous-snapshot',
    StageChange = 'stage-change',
}

export interface PerformanceEventRow {
    readonly kind: AccountEventKind;
    readonly occurredOn: string;
}

export type PerformancePayoutRow = PayoutDebitFields;

export type PerformanceSinceSnapshot =
    | {
          readonly kind: PerformanceComparabilityKind.Comparable;
          readonly normalizedBalanceChange: number;
          readonly payoutsDebitedGross: number;
          readonly profitPerTradingDay: null | number;
          readonly profitSinceSnapshot: number;
          readonly tradingDaysElapsed: null | number;
      }
    | {
          readonly kind: PerformanceComparabilityKind.NotComparable;
          readonly reason: PerformanceIncomparabilityReason;
      };

export function accountAtSnapshot(
    account: ReconstructedFundedOrEvalAccount,
): ReconstructedFundedOrEvalAccount {
    return account.atSnapshot ?? account;
}

export function performanceSinceSnapshot(
    latest: ReconstructedAccount,
    latestAsOf: string,
    previous: null | ReconstructedAccount,
    previousAsOf: null | string,
    events: readonly PerformanceEventRow[],
    payouts: readonly PerformancePayoutRow[],
): PerformanceSinceSnapshot {
    if (previous === null || previousAsOf === null) {
        return notComparable(
            PerformanceIncomparabilityReason.NoPreviousSnapshot,
        );
    }
    if (latest.kind !== previous.kind) {
        return notComparable(PerformanceIncomparabilityReason.StageChange);
    }
    const hasFundedResetInBetween = events.some(
        (event) =>
            event.kind === AccountEventKind.FundedReset &&
            compareText(event.occurredOn, previousAsOf) > 0 &&
            compareText(event.occurredOn, latestAsOf) <= 0,
    );
    if (hasFundedResetInBetween) {
        return notComparable(PerformanceIncomparabilityReason.FundedReset);
    }

    const latestBalance = balanceOf(latest);
    const previousBalance = balanceOf(previous);
    if (latestBalance === null || previousBalance === null) {
        return notComparable(PerformanceIncomparabilityReason.LiveNotModeled);
    }

    const payoutsDebitedGross = usdCentsToDollars(
        payoutsDebitedGrossBetween(
            payouts,
            previousAsOf,
            latestAsOf,
            payoutDebitDayOf(latest.plan.id.firm),
        ),
    );
    const normalizedBalanceChange = latestBalance - previousBalance;
    const profitSinceSnapshot = normalizedBalanceChange + payoutsDebitedGross;
    const tradingDaysElapsed = tradingDaysBetween(latest, previous);
    const profitPerTradingDay =
        tradingDaysElapsed === null || tradingDaysElapsed <= 0
            ? null
            : profitSinceSnapshot / tradingDaysElapsed;

    return {
        kind: PerformanceComparabilityKind.Comparable,
        normalizedBalanceChange,
        payoutsDebitedGross,
        profitPerTradingDay,
        profitSinceSnapshot,
        tradingDaysElapsed,
    };
}

function balanceOf(account: ReconstructedAccount): null | number {
    return (account.atSnapshot ?? account).state?.balance ?? null;
}

function notComparable(
    reason: PerformanceIncomparabilityReason,
): PerformanceSinceSnapshot {
    return { kind: PerformanceComparabilityKind.NotComparable, reason };
}

function tradingDaysBetween(
    latest: ReconstructedAccount,
    previous: ReconstructedAccount,
): null | number {
    return latest.kind === ReconstructedLiveKind.Live ||
        previous.kind === ReconstructedLiveKind.Live
        ? null
        : latest.state.tradingDays - previous.state.tradingDays;
}
