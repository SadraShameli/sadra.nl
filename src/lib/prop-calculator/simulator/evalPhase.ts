import { type DatedCharge } from '~/lib/prop-calculator/core/DatedCharge';
import { recordBestDay } from '~/lib/prop-calculator/core/TradingDayLedger';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';

import { runDay } from './day';
import { LossStreak, newPhaseStats } from './PhaseStats';
import {
    type AttemptOutcome,
    type EvalAttemptOptions,
    type EvalAttemptResult,
    type EvalDayRunOptions,
    type EvalWithRetriesOptions,
    type EvalWithRetriesResult,
} from './types';

export function runEvalAttempt(options: EvalAttemptOptions): EvalAttemptResult {
    const {
        commission,
        dayPolicy,
        idleDayProbability,
        intradayPathStepsPerR,
        maxEvalDays,
        plan,
        positionSizing,
        replay,
        rng,
        rrRatio,
        rungSizing,
        shouldCaptureEquity,
        start,
        totals,
        winrate,
    } = options;
    replay?.startAccount();
    const [, ...laterPhases] = plan.evalPhases;
    if (start !== undefined && laterPhases.length > 0) {
        throw new Error(
            `${plan.label}: an evaluation of several phases cannot start from an account state, because the state does not say its phase`,
        );
    }
    let state = start ? { ...start.state } : plan.initialState();
    const streak = new LossStreak(totals);
    let stats = newPhaseStats(state.startingBalance, totals, streak);
    const equityCurve: null | number[] = shouldCaptureEquity
        ? [state.balance]
        : null;

    if (plan.isInstantFunded) {
        return {
            closedForInactivity: false,
            days: 0,
            equityCurve,
            outcome: 'passed',
            state,
            stats,
            streak,
        };
    }

    let isClosedForInactivity = false;
    let days = 0;
    let outcome: AttemptOutcome = 'timed-out';

    const dayCap = start ? start.dayCap : plan.evalDayCap(maxEvalDays);
    let dayOptions: EvalDayRunOptions = {
        commission,
        dayPolicy,
        idleDayProbability,
        intradayPathStepsPerR,
        phase: TradingPhase.Eval,
        plan,
        positionSizing,
        replay,
        rng,
        rrRatio,
        rungSizing,
        state,
        stats,
        winrate,
    };
    for (let day = 0; day < dayCap; day++) {
        const { busted, closedForInactivity: idleClosure } = runDay(dayOptions);
        days += 1;
        recordBestDay(state);
        if (equityCurve) equityCurve.push(state.balance);

        if (busted) {
            isClosedForInactivity = idleClosure;
            outcome = 'busted';
            break;
        }
        const isPassed = dayOptions.plan.isPassed(state);
        const isClear = replay?.isClearToSettle(isPassed) ?? true;
        if (!isPassed || !isClear) continue;
        const nextPhase = laterPhases.shift();
        if (nextPhase === undefined) {
            outcome = 'passed';
            break;
        }
        state = nextPhase.initialState();
        stats = newPhaseStats(state.startingBalance, totals, streak);
        dayOptions = { ...dayOptions, plan: nextPhase, state, stats };
    }

    return {
        closedForInactivity: isClosedForInactivity,
        days,
        equityCurve,
        outcome,
        state,
        stats,
        streak,
    };
}

export function runEvalWithRetries(
    options: EvalWithRetriesOptions & {
        retryAffordabilityCheck?: (fee: number, dayOffset: number) => boolean;
    },
): EvalWithRetriesResult {
    const {
        commission,
        dayPolicy,
        discounts,
        idleDayProbability,
        intradayPathStepsPerR,
        maxAttempts,
        maxEvalDays,
        maxTotalEvalDays,
        plan,
        positionSizing,
        replay,
        retryAffordabilityCheck,
        rng,
        rrRatio,
        rungSizing,
        shouldCaptureEquity,
        start,
        totals,
        winrate,
    } = options;
    if (maxAttempts === undefined && maxTotalEvalDays === undefined) {
        throw new Error(
            'runEvalWithRetries needs maxAttempts or maxTotalEvalDays to bound its retries',
        );
    }
    let daysElapsed = 0;
    let attemptsUsed = 0;
    let resetFeesPaid = 0;
    const failedAttemptDays: number[] = [];
    const retryCharges: DatedCharge[] = [];

    for (;;) {
        attemptsUsed += 1;
        const attempt = runEvalAttempt({
            commission,
            dayPolicy,
            idleDayProbability,
            intradayPathStepsPerR,
            maxEvalDays,
            plan,
            positionSizing,
            replay,
            rng,
            rrRatio,
            rungSizing,
            shouldCaptureEquity,
            start: attemptsUsed === 1 ? start : undefined,
            totals,
            winrate,
        });
        daysElapsed += attempt.days;

        if (attempt.outcome === 'passed') {
            return {
                attempt,
                attemptsUsed,
                daysElapsed,
                failedAttemptDays,
                resetFeesPaid,
                retryCharges,
                terminalOutcome: null,
            };
        }

        failedAttemptDays.push(attempt.days);

        const isWithinAttemptCap =
            maxAttempts === undefined || attemptsUsed < maxAttempts;
        const isWithinDayBudget =
            maxTotalEvalDays === undefined ||
            (attempt.days > 0 && daysElapsed < maxTotalEvalDays);
        if (isWithinAttemptCap && isWithinDayBudget) {
            const fee = plan.retryFee(discounts);
            const isAffordable =
                retryAffordabilityCheck === undefined ||
                retryAffordabilityCheck(fee, daysElapsed);
            if (isAffordable) {
                resetFeesPaid += fee;
                retryCharges.push({ dayOffset: daysElapsed, fee });
                continue;
            }
        }

        return {
            attempt,
            attemptsUsed,
            daysElapsed,
            failedAttemptDays,
            resetFeesPaid,
            retryCharges,
            terminalOutcome:
                attempt.outcome === 'busted' ? 'busted' : 'timed-out',
        };
    }
}
