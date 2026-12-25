import {
    type CumulativePayoutTriggerAssumption,
    type LiveTransferHazardAssumption,
} from '~/lib/prop-calculator/advisor/Assumption';
import { type FromStateSharedError } from '~/lib/prop-calculator/simulator';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

export enum CreditBasis {
    CreditFree = 'credit-free',
    CreditInclusive = 'credit-inclusive',
}

export enum ValueResultKind {
    Candidates = 'candidates',
    NotModeled = 'not-modeled',
    PayoutStake = 'payout-stake',
    Swing = 'swing',
    Value = 'value',
}

export enum ValueUnavailableReason {
    LiveNotModeled = 'live-not-modeled',
}

export interface DualValueEstimate {
    readonly creditFree: UncertainValue;
    readonly creditInclusive: UncertainValue;
}

export interface ValueNotModeledResult {
    readonly kind: ValueResultKind.NotModeled;
    readonly reason: ValueUnavailableReason;
}

export type ValueOutcome = ValueNotModeledResult | ValueResult;

export interface ValueResult extends DualValueEstimate {
    readonly cumulativePayoutTrigger?: CumulativePayoutTriggerAssumption;
    readonly kind: ValueResultKind.Value;
    readonly liveTransfer?: LiveTransferHazardAssumption;
    readonly seed: number;
    readonly sharedError?: FromStateSharedError;
    readonly trials: number;
}

export function conservativeGapStandardError(
    a: null | number,
    b: null | number,
): null | number {
    return a === null || b === null ? null : Math.hypot(a, b);
}

export function isValueResult(outcome: ValueOutcome): outcome is ValueResult {
    return outcome.kind === ValueResultKind.Value;
}

export function notModeled(
    reason: ValueUnavailableReason,
): ValueNotModeledResult {
    return { kind: ValueResultKind.NotModeled, reason };
}

export function ownErrorEstimate(
    result: ValueResult,
    basis: CreditBasis,
): UncertainValue {
    const estimate = estimateOn(result, basis);
    const { sharedError } = result;
    return sharedError === undefined
        ? estimate
        : { ...estimate, standardError: sharedPartsOn(sharedError, basis).own };
}

export function valueGap(
    from: ValueResult,
    to: ValueResult,
    basis: CreditBasis = CreditBasis.CreditInclusive,
): UncertainValue {
    return {
        standardError: gapStandardError(from, to, basis),
        value: estimateOn(to, basis).value - estimateOn(from, basis).value,
    };
}

export function valueResult(
    estimate: DualValueEstimate,
    seed: number,
    trials: number,
    liveTransfer?: LiveTransferHazardAssumption,
): ValueResult {
    return {
        ...estimate,
        kind: ValueResultKind.Value,
        ...(liveTransfer !== undefined && { liveTransfer }),
        seed,
        trials,
    };
}

export function withCashAdded(value: ValueResult, cash: number): ValueResult {
    return {
        ...value,
        creditFree: {
            standardError: value.creditFree.standardError,
            value: value.creditFree.value + cash,
        },
        creditInclusive: {
            standardError: value.creditInclusive.standardError,
            value: value.creditInclusive.value + cash,
        },
    };
}

function estimateOn(
    result: DualValueEstimate,
    basis: CreditBasis,
): UncertainValue {
    switch (basis) {
        case CreditBasis.CreditFree: {
            return result.creditFree;
        }
        case CreditBasis.CreditInclusive: {
            return result.creditInclusive;
        }
    }
}

function gapStandardError(
    from: ValueResult,
    to: ValueResult,
    basis: CreditBasis,
): null | number {
    const a = from.sharedError;
    const b = to.sharedError;
    if (a === undefined || b === undefined) {
        return conservativeGapStandardError(
            estimateOn(from, basis).standardError,
            estimateOn(to, basis).standardError,
        );
    }
    const { freshPerDay, own } = sharedPartsOn(a, basis);
    const other = sharedPartsOn(b, basis);
    if (own === null || other.own === null) return null;
    const freshErrors =
        freshPerDay === other.freshPerDay
            ? [(b.meanRemainingDays - a.meanRemainingDays) * freshPerDay]
            : [
                  a.meanRemainingDays * freshPerDay,
                  b.meanRemainingDays * other.freshPerDay,
              ];
    return Math.hypot(own, other.own, ...freshErrors);
}

function sharedPartsOn(
    error: FromStateSharedError,
    basis: CreditBasis,
): FromStateSharedError['creditFree'] {
    switch (basis) {
        case CreditBasis.CreditFree: {
            return error.creditFree;
        }
        case CreditBasis.CreditInclusive: {
            return error.creditInclusive;
        }
    }
}
