import {
    CENTS_PER_DOLLAR,
    type Dollars,
    dollars,
    effectivePayoutRequest,
    type InstrumentSymbol,
    type LiveSimInputs,
    NoLockRetainedCushionError,
    payoutRequestSizeSchema,
    type Plan,
    serializePlanId,
    TRADING_DAYS_PER_YEAR,
} from '~/lib/prop-calculator';
import { type RulebookParameters } from '~/lib/prop-calculator/advisor';
import {
    isLiveModelApproximation,
    LiveApplicabilityKind,
    type LiveNotModeledReason,
    livePlanApplicability,
} from '~/lib/prop-calculator/firms';

export enum LiveToolNote {
    Approximation = 'approximation',
    TransitionCredit = 'transition-credit',
}

export enum LiveToolRefusal {
    Cushion = 'cushion',
    PayoutRequest = 'payout-request',
    Sizing = 'sizing',
}

export enum LiveToolStatus {
    Modeled = 'modeled',
    NotModeled = 'not-modeled',
    Refused = 'refused',
}

export interface LiveToolCalculatorInputs {
    readonly idleDayProbability: number;
    readonly instrument: InstrumentSymbol | null;
    readonly payoutRequestSize: null | number;
    readonly plan: Plan;
    readonly rrRatio: number;
    readonly seed: number;
    readonly stopPoints: null | number;
    readonly tradesPerDay: number;
    readonly trials: number;
    readonly winrate: number;
}

export type LiveToolModel =
    LiveToolModeled | LiveToolNotModeled | LiveToolRefused;

export interface LiveToolModeled {
    readonly notes: readonly LiveToolNote[];
    readonly simInputs: LiveToolSimInputs;
    readonly status: LiveToolStatus.Modeled;
}

export interface LiveToolNotModeled {
    readonly reason: LiveNotModeledReason;
    readonly status: LiveToolStatus.NotModeled;
}

export interface LiveToolRefused {
    readonly refusal: LiveToolRefusal;
    readonly status: LiveToolStatus.Refused;
}

export type LiveToolRulebook = Pick<RulebookParameters, 'payout'>;

export type LiveToolSimInputs = LiveSimInputs &
    Required<Pick<LiveSimInputs, 'payoutRequestSize' | 'retainedCushion'>>;

export function buildLiveToolModel(
    inputs: LiveToolCalculatorInputs,
    rulebook: LiveToolRulebook,
): LiveToolModel {
    const applicability = livePlanApplicability(inputs.plan.id);
    switch (applicability.kind) {
        case LiveApplicabilityKind.Builder: {
            return modeledLiveTool(
                applicability.builder(applicability.defaultCushionPercent),
                inputs,
                rulebook,
                isLiveModelApproximation(applicability)
                    ? [LiveToolNote.Approximation]
                    : [],
            );
        }
        case LiveApplicabilityKind.NotModeled: {
            return {
                reason: applicability.reason,
                status: LiveToolStatus.NotModeled,
            };
        }
        case LiveApplicabilityKind.TransitionBuilder: {
            return modeledLiveTool(
                applicability.transitionBuilder(
                    applicability.defaultCushionPercent,
                    dollars(0),
                ),
                inputs,
                rulebook,
                [
                    ...(isLiveModelApproximation(applicability)
                        ? [LiveToolNote.Approximation]
                        : []),
                    LiveToolNote.TransitionCredit,
                ],
            );
        }
    }
}

export function liveToolModelCacheKey(
    inputs: LiveToolCalculatorInputs,
    rulebook: LiveToolRulebook,
): string {
    return JSON.stringify({
        idleDayProbability: inputs.idleDayProbability,
        instrument: inputs.instrument,
        payoutRequestSize: inputs.payoutRequestSize,
        planId: serializePlanId(inputs.plan.id),
        requestCents: rulebook.payout.requestCents,
        retainedCushionCents: rulebook.payout.retainedCushionCents,
        rrRatio: inputs.rrRatio,
        seed: inputs.seed,
        stopPoints: inputs.stopPoints,
        tradesPerDay: inputs.tradesPerDay,
        trials: inputs.trials,
        winrate: inputs.winrate,
    });
}

export function modeledLiveTool(
    plan: LiveSimInputs['plan'],
    inputs: LiveToolCalculatorInputs,
    rulebook: LiveToolRulebook,
    notes: readonly LiveToolNote[],
): LiveToolModel {
    if (inputs.instrument === null || inputs.stopPoints === null) {
        return {
            refusal: LiveToolRefusal.Sizing,
            status: LiveToolStatus.Refused,
        };
    }
    const defaultCushion = defaultRetainedCushionOf(plan);
    if (defaultCushion === null) {
        return {
            refusal: LiveToolRefusal.Cushion,
            status: LiveToolStatus.Refused,
        };
    }
    const retainedCushion = dollars(
        Math.max(
            rulebook.payout.retainedCushionCents / CENTS_PER_DOLLAR,
            defaultCushion,
        ),
    );
    const requestedPayout =
        inputs.payoutRequestSize ??
        rulebook.payout.requestCents / CENTS_PER_DOLLAR;
    if (!payoutRequestSizeSchema.safeParse(requestedPayout).success) {
        return {
            refusal: LiveToolRefusal.PayoutRequest,
            status: LiveToolStatus.Refused,
        };
    }
    const payoutRequestSize = effectivePayoutRequest(plan, requestedPayout);
    const simInputs: LiveToolSimInputs = {
        horizonDays: TRADING_DAYS_PER_YEAR,
        idleDayProbability: inputs.idleDayProbability,
        instrument: inputs.instrument,
        payoutRequestSize,
        plan,
        retainedCushion,
        rrRatio: inputs.rrRatio,
        seed: inputs.seed,
        stopPoints: inputs.stopPoints,
        tradesPerDay: inputs.tradesPerDay,
        trials: inputs.trials,
        winrate: inputs.winrate,
    };
    return {
        notes,
        simInputs,
        status: LiveToolStatus.Modeled,
    };
}

function defaultRetainedCushionOf(plan: LiveSimInputs['plan']): Dollars | null {
    try {
        return plan.defaultRetainedCushion();
    } catch (error) {
        if (error instanceof NoLockRetainedCushionError) return null;
        throw error;
    }
}
