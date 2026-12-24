import { type Fraction0to1 } from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    MAX_WALK_CELLS,
    MAX_WALK_RATIO_DENOMINATOR,
    MAX_WALK_WORK,
} from './WalkLimits';

export enum EconomicsDisclosure {
    DeterministicIllustration = 'deterministic-illustration',
    DiscreteSawtooth = 'discrete-sawtooth',
    KellyNotPropSizing = 'kelly-not-prop-sizing',
    NearFreshEvalApproximation = 'near-fresh-eval-approximation',
    NoPayoutIgnoresPayoutSize = 'no-payout-ignores-payout-size',
    OnePayoutPerPayingAccount = 'one-payout-per-paying-account',
    OneValuePerPayingAttempt = 'one-value-per-paying-attempt',
    RandomWalkApproximation = 'random-walk-approximation',
    RebuyLagNotPriced = 'rebuy-lag-not-priced',
}

export enum EconomicsReason {
    AboveCap = 'above-cap',
    InvalidInput = 'invalid-input',
    NoFundedValue = 'no-funded-value',
    NoPayoutChance = 'no-payout-chance',
    NoPositiveEdge = 'no-positive-edge',
    ThresholdNotSet = 'threshold-not-set',
    TooFewAttempts = 'too-few-attempts',
    Unreachable = 'unreachable',
    UnsupportedRatio = 'unsupported-ratio',
    WalkGridTooLarge = 'walk-grid-too-large',
    ZeroAttemptCost = 'zero-attempt-cost',
}

const KELLY_DISCLOSURES: readonly EconomicsDisclosure[] = [
    EconomicsDisclosure.KellyNotPropSizing,
];

export interface EconomicsEstimate<T extends number = number> {
    standardError: null | number;
    value: T;
}

export type Quantity<T> =
    | {
          readonly disclosures: readonly EconomicsDisclosure[];
          readonly reason: EconomicsReason;
          readonly value: null;
      }
    | {
          readonly disclosures: readonly EconomicsDisclosure[];
          readonly reason: null;
          readonly value: T;
      };

export function compoundedMultiple(
    growthPerTrade: number,
    trades: number,
): Quantity<number> {
    return Number.isFinite(growthPerTrade) && isCount(trades)
        ? quantityOf(Math.exp(trades * growthPerTrade))
        : missingQuantity(EconomicsReason.InvalidInput);
}

export function economicsReasonText(
    { format, t }: EngineText,
    reason: EconomicsReason,
): string {
    switch (reason) {
        case EconomicsReason.AboveCap:
        case EconomicsReason.InvalidInput:
        case EconomicsReason.NoFundedValue:
        case EconomicsReason.NoPayoutChance:
        case EconomicsReason.NoPositiveEdge:
        case EconomicsReason.ThresholdNotSet:
        case EconomicsReason.TooFewAttempts:
        case EconomicsReason.Unreachable:
        case EconomicsReason.ZeroAttemptCost: {
            return t(`economics.reason.${reason}`);
        }
        case EconomicsReason.UnsupportedRatio: {
            return t('economics.reasonWithLimits.unsupportedRatio', {
                denominator: format.exact(MAX_WALK_RATIO_DENOMINATOR),
            });
        }
        case EconomicsReason.WalkGridTooLarge: {
            return t('economics.reasonWithLimits.walkGridTooLarge', {
                cells: format.count(MAX_WALK_CELLS),
                steps: format.count(MAX_WALK_WORK),
            });
        }
    }
}

export function expectancyPerTradeR(
    winrate: Fraction0to1,
    rrRatio: number,
): Quantity<number> {
    return isEdgeInput(winrate, rrRatio)
        ? quantityOf(winrate * rrRatio - (1 - winrate))
        : missingQuantity(EconomicsReason.InvalidInput);
}

export function fullKellyFraction(
    winrate: Fraction0to1,
    rrRatio: number,
): Quantity<number> {
    return isEdgeInput(winrate, rrRatio)
        ? quantityOf((winrate * (rrRatio + 1) - 1) / rrRatio, KELLY_DISCLOSURES)
        : missingQuantity(EconomicsReason.InvalidInput, KELLY_DISCLOSURES);
}

export function isCount(value: number): boolean {
    return Number.isSafeInteger(value) && value >= 0;
}

export function isNonNegativeAmount(value: number): boolean {
    return Number.isFinite(value) && value >= 0;
}

export function isProbability(value: number): boolean {
    return Number.isFinite(value) && value >= 0 && value <= 1;
}

export function kellyGrowthPerTrade(
    winrate: Fraction0to1,
    rrRatio: number,
): Quantity<number> {
    const kelly = fullKellyFraction(winrate, rrRatio);
    if (kelly.value === null) return kelly;
    if (kelly.value <= 0) {
        return missingQuantity(
            EconomicsReason.NoPositiveEdge,
            KELLY_DISCLOSURES,
        );
    }
    const winGrowth = winrate * Math.log(1 + kelly.value * rrRatio);
    const lossWeight = 1 - winrate;
    const lossGrowth =
        lossWeight > 0 ? lossWeight * Math.log(1 - kelly.value) : 0;
    return quantityOf(winGrowth + lossGrowth, KELLY_DISCLOSURES);
}

export function missingQuantity(
    reason: EconomicsReason,
    disclosures: readonly EconomicsDisclosure[] = [],
): Quantity<never> {
    return { disclosures, reason, value: null };
}

export function quantityOf<T>(
    value: T,
    disclosures: readonly EconomicsDisclosure[] = [],
): Quantity<T> {
    return { disclosures, reason: null, value };
}

function isEdgeInput(winrate: number, rrRatio: number): boolean {
    return isProbability(winrate) && Number.isFinite(rrRatio) && rrRatio > 0;
}
