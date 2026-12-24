import {
    evalPhaseCharges,
    evalPhaseCost,
} from '~/lib/prop-calculator/core/FeeSchedule';
import {
    assertNonNegativeSafeInteger,
    assertPositiveSafeInteger,
    FundedStage,
    newPhaseStats,
    type PayoutSink,
    runEvalWithRetries,
    runFundedDays,
    TradeTotals,
} from '~/lib/prop-calculator/simulator';

import {
    type CardResult,
    type EvalToFundedCycleOptions,
    type FundedCardOptions,
    type FundedCardResult,
    type PayoutEvent,
} from './types';

class PayoutLog implements PayoutSink {
    readonly events: PayoutEvent[] = [];

    record(dayOffset: number, traderReceives: number): void {
        this.events.push({ amount: traderReceives, dayOffset });
    }
}

export function runEvalToFundedCycle(
    options: EvalToFundedCycleOptions,
): CardResult {
    const {
        cardDayBudget,
        commission,
        discounts,
        evalDayPolicy,
        idleDayProbability,
        maxEvalDays,
        maxFundedDays,
        plan,
        positionSizing,
        replay,
        rng,
        rrRatio,
        rungSizing,
        winrate,
    } = options;
    assertPositiveSafeInteger(maxEvalDays, 'maxEvalDays');
    assertNonNegativeSafeInteger(cardDayBudget, 'cardDayBudget');
    assertNonNegativeSafeInteger(maxFundedDays, 'maxFundedDays');

    const totals = new TradeTotals();
    const {
        attempt,
        attemptsUsed,
        daysElapsed,
        failedAttemptDays,
        resetFeesPaid,
        retryCharges,
        terminalOutcome,
    } = runEvalWithRetries({
        commission,
        dayPolicy: evalDayPolicy,
        discounts,
        idleDayProbability,
        maxEvalDays,
        maxTotalEvalDays: cardDayBudget,
        plan,
        positionSizing,
        replay,
        rng,
        rrRatio,
        rungSizing,
        shouldCaptureEquity: false,
        totals,
        winrate,
    });
    const daysToPass = terminalOutcome === null ? attempt.days : null;
    const funded: FundedCardResult =
        terminalOutcome === null
            ? runFundedCard({
                  ...options,
                  dayOffsetBase: daysElapsed,
                  passed: {
                      state: attempt.state,
                      streak: attempt.streak,
                      totals,
                  },
              })
            : {
                  days: 0,
                  isAliveAtHorizon: false,
                  payouts: [],
                  resetCharges: [],
              };

    return {
        attemptsUsed,
        evalCharges: evalPhaseCharges(
            plan.fees,
            { daysToPass, failedAttemptDays, retryCharges },
            discounts,
        ),
        evalCost: evalPhaseCost(
            plan.fees,
            { daysToPass, failedAttemptDays, resetFeesPaid },
            discounts,
        ),
        evalDays: daysElapsed,
        evalRetryCharges: retryCharges,
        fundedResetCharges: funded.resetCharges,
        payouts: funded.payouts,
        totalDays: daysElapsed + funded.days,
    };
}

export function runFundedCard(options: FundedCardOptions): FundedCardResult {
    const { passed, plan } = options;
    const { state, streak, totals } = passed;
    plan.beginFundedPhase(state);
    const sink = new PayoutLog();
    const { daysElapsed, fundedResets, stage } = runFundedDays({
        commission: options.commission,
        dayOffsetBase: options.dayOffsetBase,
        dayPolicy: options.fundedDayPolicy,
        discounts: options.discounts,
        equityCurve: null,
        idleDayProbability: options.idleDayProbability,
        liveTransfer: options.liveTransfer,
        maxDays: options.maxFundedDays,
        minRetainedCushion: options.minRetainedCushion,
        payoutRequestPolicy: options.payoutRequestPolicy,
        payoutRequestSize: options.payoutRequestSize,
        plan,
        positionSizing: options.positionSizing,
        replay: options.replay,
        rng: options.rng,
        rrRatio: options.fundedRrRatio ?? options.rrRatio,
        rungSizing: options.rungSizing,
        sink,
        state,
        stats: newPhaseStats(state.balance, totals, streak),
        winrate: options.winrate,
    });
    return {
        days: daysElapsed,
        isAliveAtHorizon: stage === FundedStage.HorizonReached,
        payouts: sink.events,
        resetCharges: fundedResets,
    };
}
