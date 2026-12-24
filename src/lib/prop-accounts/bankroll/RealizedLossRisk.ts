import { minRateSamples, SampleKind } from '~/lib/prop-accounts/core';
import {
    attemptsOf,
    copyKeyOf,
    costAnalytics,
    fundedSince,
    independentValues,
    isCohortEndedAttempt,
    paidCountByDate,
    payoutTiming,
    perAttemptNetCents,
    type PortfolioLedger,
    type SampledEstimate,
    sampledRate,
} from '~/lib/prop-accounts/metrics';
import { type Dollars, dollars, fraction } from '~/lib/prop-calculator';
import { type SampleThresholds } from '~/lib/prop-calculator/advisor';
import {
    bankrollAttemptsAt,
    bankrollCohortRisk,
    bankrollNoPayoutAt,
    compoundMinimumBudget,
    EconomicsReason,
    type Quantity,
} from '~/lib/prop-calculator/economics';
import { clamp, mean } from '~/lib/prop-calculator/stats';

export const REALIZED_LOSS_RISK_SEED = 42;
export const TO_FIRST_PAYOUT_FALLBACK_DAYS = 30;

const COPIES_COUNT_ONCE = 'copied accounts count once';

export enum RealizedSampleKind {
    AllLost = 'all-lost',
    NoneLost = 'none-lost',
    TooFew = 'too-few',
}

export interface RealizedLossRisk {
    readonly attemptPaysRate: null | SampledEstimate;
    readonly attempts: null | number;
    readonly batchLossProbability: null | {
        readonly standardError: null | number;
        readonly value: number;
    };
    readonly meanNetPerAttemptCents: number;
    readonly minimumBudget: Quantity<Dollars>;
    readonly noPayoutProbability: null | number;
    readonly reason: EconomicsReason | null;
    readonly sampleCount: number;
    readonly sampleNote: null | RealizedSampleNote;
    readonly toFirstPayoutDays: number;
    readonly toFirstPayoutMeasured: boolean;
}

export interface RealizedLossRiskInputs {
    readonly asOfDate: string;
    readonly attemptCostCents: number;
    readonly availableCents: number;
    readonly draws: number;
    readonly ledger: PortfolioLedger;
    readonly lossRiskThreshold: null | number;
    readonly sampleThresholds: SampleThresholds;
    readonly seed: number;
    readonly toFirstPayoutFallbackDays: number;
}

export interface RealizedSampleNote {
    readonly kind: RealizedSampleKind;
    readonly text: string;
}

export function pooledAttemptCostCentsOf(
    ledger: PortfolioLedger,
): null | number {
    const totals = costAnalytics(ledger, new Map()).perPlan.reduce(
        (sum, row) => ({
            attempts: sum.attempts + row.attempts,
            spendCents: sum.spendCents + row.acquisitionSpend,
        }),
        { attempts: 0, spendCents: 0 },
    );
    return totals.attempts === 0 ? null : totals.spendCents / totals.attempts;
}

export function realizedLossRisk(
    inputs: RealizedLossRiskInputs,
): RealizedLossRisk {
    const measuredDays = measuredMeanDaysToFirstPayout(
        inputs.ledger,
        inputs.asOfDate,
    );
    const toFirstPayoutDays = measuredDays ?? inputs.toFirstPayoutFallbackDays;
    const netValuesCents = perAttemptNetCents(
        inputs.ledger,
        inputs.asOfDate,
        toFirstPayoutDays,
    );
    const netValuesDollars = netValuesCents.map((cents) => cents / 100);
    const meanNetCents = netValuesCents.length === 0 ? 0 : mean(netValuesCents);
    const attemptPaysRate = pooledAttemptPaysRate(
        inputs.ledger,
        inputs.asOfDate,
        toFirstPayoutDays,
    );
    const sampleNote = realizedSampleNoteOf(
        netValuesCents,
        inputs.sampleThresholds,
    );
    const base = {
        attemptPaysRate,
        meanNetPerAttemptCents: meanNetCents,
        sampleCount: netValuesCents.length,
        sampleNote,
        toFirstPayoutDays,
        toFirstPayoutMeasured: measuredDays !== null,
    };
    if (
        sampleNote !== null ||
        netValuesCents.length === 0 ||
        meanNetCents <= 0
    ) {
        const reason =
            sampleNote === null ||
            sampleNote.kind === RealizedSampleKind.AllLost
                ? EconomicsReason.NoPositiveEdge
                : EconomicsReason.TooFewAttempts;
        return {
            ...base,
            attempts: null,
            batchLossProbability: null,
            minimumBudget: {
                disclosures: [],
                reason,
                value: null,
            },
            noPayoutProbability: null,
            reason,
        };
    }
    const attemptCostDollars = inputs.attemptCostCents / 100;
    const attempts = bankrollAttemptsAt(
        dollars(inputs.availableCents / 100),
        dollars(attemptCostDollars),
    );
    const batchLossProbability =
        attempts === null
            ? null
            : batchLossProbabilityOf(
                  netValuesDollars,
                  attempts,
                  inputs.draws,
                  inputs.seed,
              );
    const minimumBudget = compoundMinimumBudget({
        costPerAttempt: dollars(attemptCostDollars),
        lossThreshold:
            inputs.lossRiskThreshold === null
                ? null
                : fraction(inputs.lossRiskThreshold),
        netValues: netValuesDollars,
        seed: inputs.seed,
    });
    return {
        ...base,
        attempts,
        batchLossProbability,
        minimumBudget,
        noPayoutProbability:
            attemptPaysRate === null || attempts === null
                ? null
                : bankrollNoPayoutAt(
                      fraction(clamp(attemptPaysRate.value, 0, 1)),
                      attempts,
                  ),
        reason: null,
    };
}

export function realizedSampleNoteOf(
    netValues: readonly number[],
    thresholds: SampleThresholds,
): null | RealizedSampleNote {
    const count = netValues.length;
    if (count === 0) return null;
    const { minEvalAttempts } = thresholds;
    if (count < minRateSamples(SampleKind.EvalAttempts, thresholds)) {
        const subject = `${count === 1 ? '1 ended attempt' : `${String(count)} ended attempts`} (${COPIES_COUNT_ONCE}) ${count === 1 ? 'is' : 'are'}`;
        const below =
            minEvalAttempts === null
                ? ''
                : ` below your minimum of ${String(minEvalAttempts)},`;
        return {
            kind: RealizedSampleKind.TooFew,
            text: `${subject}${below} too few to tell whether there is an edge`,
        };
    }
    if (netValues.every((net) => net < 0)) {
        return {
            kind: RealizedSampleKind.AllLost,
            text: `${count === 1 ? 'The only attempt' : `All ${String(count)} attempts`} lost money (${COPIES_COUNT_ONCE})`,
        };
    }
    return netValues.every((net) => net >= 0)
        ? {
              kind: RealizedSampleKind.NoneLost,
              text: `${count === 1 ? 'The only attempt has not' : `None of the ${String(count)} attempts`} lost money yet (${COPIES_COUNT_ONCE}), so the risk of a loss cannot be estimated`,
          }
        : null;
}

function batchLossProbabilityOf(
    netValuesDollars: readonly number[],
    attempts: number,
    draws: number,
    seed: number,
): null | { readonly standardError: null | number; readonly value: number } {
    const outcome = bankrollCohortRisk(
        netValuesDollars,
        attempts,
        draws,
        seed,
    ).value;
    return outcome === null
        ? null
        : {
              standardError: outcome.lossProbability.standardError,
              value: outcome.lossProbability.value,
          };
}

function measuredMeanDaysToFirstPayout(
    ledger: PortfolioLedger,
    asOfDate: string,
): null | number {
    let weightedDays = 0;
    let samples = 0;
    for (const plan of payoutTiming(ledger, asOfDate).perPlan) {
        if (plan.toFirstPayout === null) continue;
        weightedDays += plan.toFirstPayout.value * plan.toFirstPayout.n;
        samples += plan.toFirstPayout.n;
    }
    return samples === 0 ? null : weightedDays / samples;
}

function pooledAttemptPaysRate(
    ledger: PortfolioLedger,
    asOfDate: string,
    horizonDays: number,
): null | SampledEstimate {
    const shares = independentValues(
        ledger.resolvedAccounts.flatMap((entry) => {
            if (!isCohortEndedAttempt(entry, asOfDate, horizonDays)) return [];
            const attempts = attemptsOf(entry);
            const funded = fundedSince(entry);
            const hasPaid =
                funded !== null &&
                paidCountByDate(entry, funded.on, asOfDate) > 0;
            return Array.from({ length: attempts }, (_, ordinal) => ({
                ...copyKeyOf(entry),
                ordinal,
                value: hasPaid && ordinal === attempts - 1 ? 1 : 0,
            }));
        }),
    );
    return sampledRate(
        shares.filter((share) => share > 0.5).length,
        shares.length,
    );
}
