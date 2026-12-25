import {
    type AccountState,
    CALENDAR_DAYS_PER_WEEK,
    CENTS_PER_DOLLAR,
    dollars,
    type DrawdownState,
    effectivePayoutRequest,
    floorToWholeCents,
    type FundedCycleTracker,
    isAtOrBelowWithinCentTolerance,
    ladderStepLookup,
    minimumPayoutRequest,
    ONE_CENT,
    PayoutDayGateBasis,
    type PayoutEvaluation,
    PayoutEvaluationKind,
    PayoutGate,
    payoutProfitBases,
    payoutReferenceThreshold,
    PayoutRequestPolicy,
    perRequestCeiling,
    type Plan,
    postPayoutThreshold,
    requiredDayGateDays,
    SESSION_DAYS_PER_CALENDAR_WEEK,
    sessionDaysForCalendarDays,
} from '~/lib/prop-calculator/core';

import { type AccountPendingPayoutCounts } from './AccountSnapshotInput';
import {
    LiveTriggerScope,
    payoutAfterSnapshotReason,
    type PayoutBlockReason,
    payoutBlockReasonFromGate,
    type PolicyCitation,
    wouldTriggerLiveBlockReason,
} from './PayoutBlockReason';

export const DEFAULT_PAYOUT_REQUEST_SIZE = dollars(500);

const MAX_SHORTFALL_SEARCH_CENTS = 100_000_000;

export enum PayoutPathStepUnit {
    Count = 'count',
    Days = 'days',
    Dollars = 'dollars',
    None = 'none',
}

export enum PayoutReadinessKind {
    Blocked = 'blocked',
    Eligible = 'eligible',
}

export enum PayoutWaitBasis {
    CalendarDays = 'calendar-days',
    NoClosedForm = 'no-closed-form',
    Profit = 'profit',
    QualifyingDays = 'qualifying-days',
}

export interface BlockedPayoutReadiness {
    readonly kind: PayoutReadinessKind.Blocked;
    readonly reason: PayoutBlockReason;
    readonly wait: null | PayoutWait;
}

export interface CalendarDaysWait {
    readonly basis: PayoutWaitBasis.CalendarDays;
    readonly daysStillNeeded: number;
}

export interface EligiblePayoutReadiness {
    readonly kind: PayoutReadinessKind.Eligible;
    readonly requestedAmount: number;
    readonly traderReceives: number;
}

export interface LiveTriggerCountLimit {
    readonly firmTotalCap: null | number;
    readonly firmTotalSource: null | PolicyCitation;
    readonly paidPayoutsSinceLastLiveAccount: null | number;
    readonly perAccountCap: null | number;
    readonly perAccountSource: null | PolicyCitation;
}

export interface NoClosedFormWait {
    readonly basis: PayoutWaitBasis.NoClosedForm;
}

export interface PayoutPathStep {
    readonly gate: PayoutGate;
    readonly largestDayProfit?: number;
    readonly remaining: null | number;
    readonly satisfied: boolean;
    readonly unit: PayoutPathStepUnit;
}

export type PayoutReadiness = BlockedPayoutReadiness | EligiblePayoutReadiness;

export interface PayoutReadinessOptions extends AccountPendingPayoutCounts {
    readonly liveTrigger: LiveTriggerCountLimit;
    readonly minRetainedCushion: number;
    readonly payoutRequestSize?: number | undefined;
    readonly pendingPayouts: number;
}

export type PayoutWait =
    CalendarDaysWait | NoClosedFormWait | ProfitWait | QualifyingDaysWait;

export interface ProfitWait {
    readonly basis: PayoutWaitBasis.Profit;
    readonly largestDayProfit?: number;
    readonly profitStillNeeded: number;
}

export interface QualifyingDaysWait {
    readonly basis: PayoutWaitBasis.QualifyingDays;
    readonly daysStillNeeded: number;
}

interface DocumentedPayoutEvaluationInput {
    readonly minRetainedCushion: number;
    readonly payoutRequestSize: number;
    readonly plan: Plan;
    readonly state: AccountState;
    readonly tracker: FundedCycleTracker;
}

export function dayGateProgressOf(
    plan: Plan,
    state: AccountState,
    tracker: FundedCycleTracker,
): {
    readonly satisfied: boolean;
    readonly wait: CalendarDaysWait | QualifyingDaysWait;
} {
    const required = requiredDayGateDays(plan, tracker);
    switch (plan.payoutDayGateBasis) {
        case PayoutDayGateBasis.CalendarDaysSinceFirstTradeOfCycle:
        case PayoutDayGateBasis.CalendarDaysSinceFirstTradeOrPayout: {
            const requiredSessionDays = sessionDaysForCalendarDays(required);
            const sessionDaysSinceAnchor = tracker.sessionDaysSinceAnchor ?? 0;
            const remainingSessionDays = Math.max(
                0,
                requiredSessionDays - sessionDaysSinceAnchor,
            );
            return {
                satisfied:
                    tracker.sessionDaysSinceAnchor !== null &&
                    sessionDaysSinceAnchor >= requiredSessionDays,
                wait: {
                    basis: PayoutWaitBasis.CalendarDays,
                    daysStillNeeded: Math.ceil(
                        (remainingSessionDays * CALENDAR_DAYS_PER_WEEK) /
                            SESSION_DAYS_PER_CALENDAR_WEEK,
                    ),
                },
            };
        }
        case PayoutDayGateBasis.QualifyingDaysSincePassOrPayout: {
            const progress = tracker.dayGateProgress(plan, state);
            return {
                satisfied: progress >= required,
                wait: {
                    basis: PayoutWaitBasis.QualifyingDays,
                    daysStillNeeded: Math.max(0, required - progress),
                },
            };
        }
    }
}

export function evaluateDocumentedPayout(
    input: DocumentedPayoutEvaluationInput,
): PayoutEvaluation {
    return input.tracker.evaluatePayout({
        minRetainedCushion: input.minRetainedCushion,
        payoutRequestPolicy: PayoutRequestPolicy.FullRequestOnly,
        payoutRequestSize: input.payoutRequestSize,
        plan: input.plan,
        state: input.state,
    });
}

export function isCycleEndingGate(gate: PayoutGate): boolean {
    switch (gate) {
        case PayoutGate.AccountConcluded:
        case PayoutGate.FundedConsistency:
        case PayoutGate.LadderExhausted:
        case PayoutGate.LifetimeDollarCapReached: {
            return true;
        }
        case PayoutGate.BelowFullRequest:
        case PayoutGate.BelowMinPayoutProfit:
        case PayoutGate.BelowMinRequest:
        case PayoutGate.DayGateNotMet:
        case PayoutGate.EarlyWithdrawalBelowFloor:
        case PayoutGate.EarlyWithdrawalBelowMinimum:
        case PayoutGate.LadderStepUnaffordable:
        case PayoutGate.NothingWithdrawable: {
            return false;
        }
    }
}

export function liveTriggerBlockReasonFor(
    payoutsIssued: number,
    limit: LiveTriggerCountLimit,
    pendingPayoutCount: number,
    otherAccountsPendingPayoutCount: number,
): null | PayoutBlockReason {
    const accountPayoutsTaken = payoutsIssued + pendingPayoutCount;
    if (
        limit.perAccountCap !== null &&
        accountPayoutsTaken + 1 >= limit.perAccountCap
    ) {
        return wouldTriggerLiveBlockReason({
            payoutsTaken: accountPayoutsTaken,
            scope: LiveTriggerScope.Account,
            ...(limit.perAccountSource && { source: limit.perAccountSource }),
            triggerAtPayoutCount: limit.perAccountCap,
        });
    }
    if (
        limit.firmTotalCap !== null &&
        limit.paidPayoutsSinceLastLiveAccount !== null
    ) {
        const firmPayoutsTaken =
            limit.paidPayoutsSinceLastLiveAccount +
            pendingPayoutCount +
            otherAccountsPendingPayoutCount;
        if (firmPayoutsTaken + 1 >= limit.firmTotalCap) {
            return wouldTriggerLiveBlockReason({
                payoutsTaken: firmPayoutsTaken,
                scope: LiveTriggerScope.Firm,
                ...(limit.firmTotalSource && {
                    source: limit.firmTotalSource,
                }),
                triggerAtPayoutCount: limit.firmTotalCap,
            });
        }
    }
    return null;
}

export function missingPayoutProfit(
    input: DocumentedPayoutEvaluationInput,
): null | ProfitWait {
    const { plan, state, tracker } = input;
    const profitStillNeeded = smallestExtraProfit(plan, state, (after) => {
        const evaluation = evaluateDocumentedPayout({ ...input, state: after });
        return (
            evaluation.kind === PayoutEvaluationKind.Eligible &&
            evaluation.keepsRetainedCushion
        );
    });
    if (profitStillNeeded === null) return null;
    return {
        basis: PayoutWaitBasis.Profit,
        ...largestDayProfitOf(plan, state, tracker, profitStillNeeded),
        profitStillNeeded,
    };
}

export function payoutPath(
    state: AccountState,
    plan: Plan,
    tracker: FundedCycleTracker,
    minRetainedCushion: number,
    payoutRequestSize: number = DEFAULT_PAYOUT_REQUEST_SIZE,
): readonly PayoutPathStep[] {
    const steps: PayoutPathStep[] = [];
    const moneyStep = (
        gate: PayoutGate,
        remaining: null | number,
        isSatisfied: boolean,
    ): PayoutPathStep => ({
        gate,
        ...(remaining !== null &&
            largestDayProfitOf(plan, state, tracker, remaining)),
        remaining,
        satisfied: isSatisfied,
        unit: PayoutPathStepUnit.Dollars,
    });

    const conclusionGate = plan.conclusionGate(
        tracker.payoutsIssued,
        tracker.cumulativePayout,
    );
    steps.push(
        {
            gate: PayoutGate.AccountConcluded,
            remaining: null,
            satisfied: conclusionGate !== PayoutGate.AccountConcluded,
            unit: PayoutPathStepUnit.None,
        },
        {
            gate: PayoutGate.LifetimeDollarCapReached,
            remaining:
                plan.maxLifetimePayoutDollars === null
                    ? null
                    : Math.max(
                          0,
                          plan.maxLifetimePayoutDollars -
                              tracker.cumulativePayout,
                      ),
            satisfied: conclusionGate !== PayoutGate.LifetimeDollarCapReached,
            unit: PayoutPathStepUnit.Dollars,
        },
        {
            gate: PayoutGate.LadderExhausted,
            remaining: null,
            satisfied: conclusionGate !== PayoutGate.LadderExhausted,
            unit: PayoutPathStepUnit.None,
        },
    );

    const consistency = plan.fundedConsistencyRule(tracker.payoutsIssued);
    const isConsistentAt = (at: AccountState): boolean =>
        consistency?.isViolated(
            tracker.cycleBestDayProfit,
            at.balance - tracker.lastPayoutBalance,
        ) !== true;
    steps.push(
        moneyStep(
            PayoutGate.FundedConsistency,
            smallestExtraProfit(plan, state, isConsistentAt),
            isConsistentAt(state),
        ),
    );

    const dayGate = dayGateProgressOf(plan, state, tracker);
    steps.push({
        gate: PayoutGate.DayGateNotMet,
        remaining: dayGate.satisfied ? null : dayGate.wait.daysStillNeeded,
        satisfied: dayGate.satisfied,
        unit: PayoutPathStepUnit.Days,
    });

    const requested = effectivePayoutRequest(plan, payoutRequestSize);
    const hasEnoughProfitAt = (at: AccountState): boolean =>
        hasMinimumProfit(plan, at, tracker) ||
        isEarlyWithdrawalPossible(plan, at, tracker, requested);
    const isProfitEnough = hasEnoughProfitAt(state);
    steps.push(
        moneyStep(
            PayoutGate.BelowMinPayoutProfit,
            smallestExtraProfit(plan, state, hasEnoughProfitAt),
            isProfitEnough,
        ),
    );

    const earlyWithdrawal = earlyWithdrawalStepsOf(
        plan,
        state,
        tracker,
        isProfitEnough,
        requested,
    );
    steps.push(earlyWithdrawal.floor, earlyWithdrawal.minimum);

    const roomAt = (at: AccountState): number =>
        payoutRoom(plan, tracker, at, minRetainedCushion);
    const ladderStep = ladderStepLookup(
        plan.payoutLadder,
        tracker.payoutsIssued,
    );
    const ceilingAt = (at: AccountState) => {
        const profit = at.balance - tracker.lastPayoutBalance;
        return perRequestCeiling({
            deniesIfUnaffordable:
                plan.payoutLadder?.deniesIfUnaffordable ?? false,
            ladderStep,
            payoutRequestSize: undefined,
            poolLimit: payoutProfitBases(plan, at, profit).forRequest,
            profitShareCap:
                plan.payoutProfitShare === null
                    ? undefined
                    : plan.payoutProfitShare * profit,
            withdrawable: roomAt(at),
        });
    };
    const withdrawable = roomAt(state);
    const ceiling = ceilingAt(state);
    const hasRoomAt = (at: AccountState): boolean => roomAt(at) > 0;
    steps.push(
        moneyStep(
            PayoutGate.NothingWithdrawable,
            withdrawable > 0 ||
                smallestExtraProfit(plan, state, hasRoomAt) === null
                ? null
                : smallestExtraProfit(
                      plan,
                      state,
                      (after) => roomAt(after) >= 0,
                  ),
            withdrawable > 0,
        ),
        {
            gate: PayoutGate.LadderStepUnaffordable,
            remaining: null,
            satisfied: !(
                ceiling.kind === 'blocked' &&
                ceiling.gate === PayoutGate.LadderStepUnaffordable
            ),
            unit: PayoutPathStepUnit.None,
        },
    );

    const minRequest = minimumPayoutRequest(plan);
    const { requestCap } = plan.resolvedPayoutCap(state, tracker.payoutsIssued);
    const stepAmount =
        ladderStep.kind === 'step' ? ladderStep.amount : Infinity;
    const fullRequestAmount = Math.min(
        requested,
        requestCap ?? Infinity,
        stepAmount,
    );
    const isMinimumCoveredAt = (at: AccountState): boolean =>
        roomAt(at) >= minRequest;
    const isRequestCoveredAt = (at: AccountState): boolean => {
        const available = ceilingAt(at);
        return (
            available.kind === 'amount' &&
            isAtOrBelowWithinCentTolerance(fullRequestAmount, available.amount)
        );
    };
    steps.push(
        moneyStep(
            PayoutGate.BelowMinRequest,
            smallestExtraProfit(plan, state, isMinimumCoveredAt),
            isMinimumCoveredAt(state),
        ),
        moneyStep(
            PayoutGate.BelowFullRequest,
            smallestExtraProfit(plan, state, isRequestCoveredAt),
            isRequestCoveredAt(state),
        ),
    );

    return steps;
}

export function payoutReadiness(
    plan: Plan,
    state: AccountState,
    tracker: FundedCycleTracker,
    options: PayoutReadinessOptions,
): PayoutReadiness {
    const newerPayout = payoutAfterSnapshotReason(options.pendingPayouts);
    if (newerPayout !== null) {
        return {
            kind: PayoutReadinessKind.Blocked,
            reason: newerPayout,
            wait: null,
        };
    }
    const requested = effectivePayoutRequest(
        plan,
        options.payoutRequestSize ?? DEFAULT_PAYOUT_REQUEST_SIZE,
    );
    const { otherAccountsPendingPayoutCount, pendingPayoutCount } = options;
    const input: DocumentedPayoutEvaluationInput = {
        minRetainedCushion: options.minRetainedCushion,
        payoutRequestSize: requested,
        plan,
        state,
        tracker,
    };
    const evaluation = evaluateDocumentedPayout(input);
    const blockedAt = (gate: PayoutGate): BlockedPayoutReadiness => {
        const liveTriggerReason = isCycleEndingGate(gate)
            ? null
            : liveTriggerBlockReasonFor(
                  tracker.payoutsIssued,
                  options.liveTrigger,
                  pendingPayoutCount,
                  otherAccountsPendingPayoutCount,
              );
        return {
            kind: PayoutReadinessKind.Blocked,
            reason: liveTriggerReason ?? payoutBlockReasonFromGate(gate),
            wait: waitFor(input, gate),
        };
    };
    switch (evaluation.kind) {
        case PayoutEvaluationKind.Blocked: {
            return blockedAt(evaluation.gate);
        }
        case PayoutEvaluationKind.Eligible: {
            const liveTriggerReason = liveTriggerBlockReasonFor(
                tracker.payoutsIssued,
                options.liveTrigger,
                pendingPayoutCount,
                otherAccountsPendingPayoutCount,
            );
            if (liveTriggerReason !== null) {
                return {
                    kind: PayoutReadinessKind.Blocked,
                    reason: liveTriggerReason,
                    wait: null,
                };
            }
            if (!evaluation.keepsRetainedCushion) {
                return blockedAt(PayoutGate.BelowFullRequest);
            }
            return {
                kind: PayoutReadinessKind.Eligible,
                requestedAmount: evaluation.debited,
                traderReceives: evaluation.traderReceives,
            };
        }
    }
}

export function payoutRoom(
    plan: Plan,
    tracker: FundedCycleTracker,
    state: AccountState,
    minRetainedCushion: number,
): number {
    const threshold = postPayoutThreshold(
        plan.fundedDrawdown,
        state,
        plan.payoutFloorEffect,
        plan.accountSize,
    );
    return Math.min(
        tracker.withdrawableNow({ minRetainedCushion, plan, state }),
        state.balance -
            plan.payoutBalanceFloor(
                { ...state, threshold },
                minRetainedCushion,
            ),
    );
}

function earlyWithdrawalNotOfferedStep(gate: PayoutGate): PayoutPathStep {
    return {
        gate,
        remaining: null,
        satisfied: true,
        unit: PayoutPathStepUnit.None,
    };
}

function earlyWithdrawalStepsOf(
    plan: Plan,
    state: AccountState,
    tracker: FundedCycleTracker,
    isProfitEnough: boolean,
    requested: number,
): { readonly floor: PayoutPathStep; readonly minimum: PayoutPathStep } {
    const rule = plan.oneTimeEarlyWithdrawal;
    const isOffered =
        !isProfitEnough &&
        rule !== null &&
        plan.takesOneTimeEarlyWithdrawal &&
        tracker.payoutsIssued === 0;
    if (!isOffered) {
        return {
            floor: earlyWithdrawalNotOfferedStep(
                PayoutGate.EarlyWithdrawalBelowFloor,
            ),
            minimum: earlyWithdrawalNotOfferedStep(
                PayoutGate.EarlyWithdrawalBelowMinimum,
            ),
        };
    }
    const allowance = rule.maxProfitShare * plan.accountProfit(state);
    const debited = Math.min(requested, allowance);
    const floorThreshold = payoutReferenceThreshold(plan, state);
    const isFloorSatisfied = state.balance - debited > floorThreshold;
    return {
        floor: {
            gate: PayoutGate.EarlyWithdrawalBelowFloor,
            remaining: null,
            satisfied: isFloorSatisfied,
            unit: PayoutPathStepUnit.None,
        },
        minimum: {
            gate: PayoutGate.EarlyWithdrawalBelowMinimum,
            remaining: isFloorSatisfied
                ? Math.max(0, rule.minRequest - debited)
                : null,
            satisfied: !isFloorSatisfied || debited >= rule.minRequest,
            unit: PayoutPathStepUnit.Dollars,
        },
    };
}

function hasMinimumProfit(
    plan: Plan,
    state: AccountState,
    tracker: FundedCycleTracker,
): boolean {
    const required =
        tracker.payoutsIssued === 0
            ? plan.minPayoutProfit
            : (plan.minPayoutProfitPerCycle ?? dollars(0));
    const { forMinimum } = payoutProfitBases(
        plan,
        state,
        state.balance - tracker.lastPayoutBalance,
    );
    return forMinimum >= required;
}

function isEarlyWithdrawalPossible(
    plan: Plan,
    state: AccountState,
    tracker: FundedCycleTracker,
    requested: number,
): boolean {
    const rule = plan.oneTimeEarlyWithdrawal;
    if (
        rule === null ||
        !plan.takesOneTimeEarlyWithdrawal ||
        tracker.payoutsIssued > 0
    ) {
        return false;
    }
    const allowance = rule.maxProfitShare * plan.accountProfit(state);
    const debited = Math.min(requested, allowance);
    return (
        debited >= rule.minRequest &&
        isAtOrBelowWithinCentTolerance(requested, allowance) &&
        state.balance - debited > payoutReferenceThreshold(plan, state)
    );
}

function largestDayProfitOf(
    plan: Plan,
    state: AccountState,
    tracker: FundedCycleTracker,
    extraProfit: number,
): null | Pick<ProfitWait, 'largestDayProfit'> {
    const rule = plan.fundedConsistencyRule(tracker.payoutsIssued);
    const cycleProfit = state.balance + extraProfit - tracker.lastPayoutBalance;
    if (
        rule === null ||
        rule.isViolated(tracker.cycleBestDayProfit, cycleProfit) ||
        !rule.isViolated(extraProfit, cycleProfit)
    ) {
        return null;
    }
    const allowed = floorToWholeCents(rule.maxBestDayShare * cycleProfit);
    return {
        largestDayProfit: rule.isViolated(allowed, cycleProfit)
            ? floorToWholeCents(allowed - ONE_CENT)
            : allowed,
    };
}

function smallestExtraProfit(
    plan: Plan,
    state: AccountState,
    isEnough: (after: AccountState) => boolean,
): null | number {
    const isEnoughAt = (extraCents: number): boolean =>
        isEnough(stateAfterProfit(plan, state, extraCents / CENTS_PER_DOLLAR));
    if (isEnoughAt(0)) return 0;
    let lo = 0;
    let hi = 1;
    while (!isEnoughAt(hi)) {
        if (hi >= MAX_SHORTFALL_SEARCH_CENTS) return null;
        lo = hi;
        hi = Math.min(hi * 2, MAX_SHORTFALL_SEARCH_CENTS);
    }
    while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (isEnoughAt(mid)) {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    return hi / CENTS_PER_DOLLAR;
}

function stateAfterProfit(
    plan: Plan,
    state: AccountState,
    extraProfit: number,
): AccountState {
    if (extraProfit === 0) return state;
    const after: DrawdownState = {
        balance: dollars(state.balance + extraProfit),
        startingBalance: state.startingBalance,
        threshold: state.threshold,
        thresholdLocked: state.thresholdLocked,
    };
    plan.fundedDrawdown.onTrade(after, extraProfit);
    plan.fundedDrawdown.onDayClose(after);
    return { ...state, ...after };
}

function waitFor(
    input: DocumentedPayoutEvaluationInput,
    gate: PayoutGate,
): null | PayoutWait {
    switch (gate) {
        case PayoutGate.AccountConcluded:
        case PayoutGate.LadderExhausted:
        case PayoutGate.LifetimeDollarCapReached: {
            return null;
        }
        case PayoutGate.BelowFullRequest:
        case PayoutGate.BelowMinPayoutProfit:
        case PayoutGate.BelowMinRequest:
        case PayoutGate.EarlyWithdrawalBelowFloor:
        case PayoutGate.EarlyWithdrawalBelowMinimum:
        case PayoutGate.FundedConsistency:
        case PayoutGate.LadderStepUnaffordable:
        case PayoutGate.NothingWithdrawable: {
            return missingPayoutProfit(input);
        }
        case PayoutGate.DayGateNotMet: {
            return dayGateProgressOf(input.plan, input.state, input.tracker)
                .wait;
        }
    }
}
