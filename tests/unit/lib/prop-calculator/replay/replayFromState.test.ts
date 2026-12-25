import { describe, expect, it } from 'vitest';

import {
    type AccountState,
    dollars,
    EodTrailingDrawdown,
    type FromStateSimOutputs,
    type Plan,
    type ReplaySimInputs,
    simulate,
    simulateFromState,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    ReplayTally,
    SignalOutcome,
    type TradeReplay,
} from '~/lib/prop-calculator/replay';

import { moneyPlan, replayOf, simInputs, tradeOn } from './replayFixtures';

const WEEK = ['2024-01-08', '2024-01-09', '2024-01-10', '2024-01-11'];
const MIXED_RESULTS = [1, -1, 2, -1, -1, 1, 2, -1];

function fromState(
    inputs: ReplaySimInputs,
    overrides: Partial<AccountState> = {},
): FromStateSimOutputs {
    return simulateFromState({
        ...inputs,
        start: {
            phase: TradingPhase.Eval,
            state: { ...inputs.plan.initialState(), ...overrides },
        },
    });
}

function mixedReplay(): TradeReplay {
    return replayOf(
        MIXED_RESULTS.map((result, index) =>
            tradeOn(
                `2024-01-${String(8 + index + (index > 4 ? 2 : 0)).padStart(2, '0')}`,
                14,
                result,
            ),
        ),
        { blockDays: 2 },
    );
}

function steadyReplay(resultR: number): TradeReplay {
    return replayOf(WEEK.map((day) => tradeOn(day, 14, resultR)));
}

function trailingPlan(): Plan {
    return moneyPlan({
        drawdown: new EodTrailingDrawdown({
            amount: dollars(1000),
            lock: {
                atProfit: dollars(500),
                lockedThreshold: (start) => start,
            },
        }),
    });
}

describe('simulateFromState with a replay', () => {
    it.each([
        ['a fixed floor', moneyPlan()],
        ['a trailing floor', trailingPlan()],
    ])(
        'ends exactly as a fresh run from the state of a fresh account, with %s',
        (_, plan) => {
            const inputs = simInputs(plan, {
                replay: mixedReplay(),
                riskPerTrade: 250,
                trials: 300,
            });
            const fresh = simulate(inputs);
            const out = fromState(inputs);
            expect(fresh.evalPassProbability).toBeGreaterThan(0);
            expect(fresh.evalPassProbability).toBeLessThan(1);
            expect(out.evalPassProbability).toBe(fresh.evalPassProbability);
            expect(out.bustProbability).toBe(fresh.bustProbability);
            expect(out.timeoutProbability).toBe(fresh.timeoutProbability);
            expect(out.daysToPassValues).toEqual(fresh.daysToPassValues);
        },
    );

    it('counts only the signals of the run from the state', () => {
        const replayTally = new ReplayTally();
        const freshTally = new ReplayTally();
        const inputs = simInputs(moneyPlan(), {
            replay: steadyReplay(-1),
            trials: 10,
        });
        simulate({ ...inputs, replayTally: freshTally });
        fromState({ ...inputs, replayTally }, { balance: 49_100 });
        expect(freshTally.shares().taken).toBe(1);
        expect(replayTally.countOf(SignalOutcome.Placed)).toBe(10);
    });

    it('never gives a better chance with less room above the floor', () => {
        const inputs = simInputs(moneyPlan(), {
            replay: mixedReplay(),
            riskPerTrade: 250,
            trials: 300,
        });
        const passes = [49_000, 49_250, 49_500, 49_750].map(
            (threshold) => fromState(inputs, { threshold }).evalPassProbability,
        );
        expect(passes).toEqual(passes.toSorted((a, b) => b - a));
        expect(passes.at(0)).toBeGreaterThan(passes.at(-1) ?? 1);
    });

    it('keeps a floor that already locked where it is', () => {
        const inputs = simInputs(trailingPlan(), {
            maxEvalDays: 3,
            replay: steadyReplay(1),
            trials: 10,
        });
        const locked = {
            balance: 50_200,
            peakDayCloseProfit: 600,
            threshold: 50_000,
            thresholdLocked: true,
        };
        const rising = fromState(inputs, locked);
        expect(rising.bustProbability).toBe(0);
        const falling = { ...inputs, replay: steadyReplay(-1) };
        expect(fromState(falling, locked).bustProbability).toBe(1);
        expect(
            fromState({ ...falling, maxEvalDays: 1 }, locked)
                .timeoutProbability,
        ).toBe(1);
    });

    it('passes on the first day when one winner is missing', () => {
        const inputs = simInputs(moneyPlan(), {
            replay: steadyReplay(1),
            trials: 10,
        });
        const out = fromState(inputs, {
            balance: 50_900,
            elapsedDays: 9,
            tradingDays: 9,
        });
        expect(out.evalPassProbability).toBe(1);
        expect(out.daysToPassP50).toBe(1);
    });

    it('runs out of days on the days that are left, not on a new count', () => {
        const inputs = simInputs(moneyPlan(), {
            maxEvalDays: 10,
            replay: steadyReplay(1),
            trials: 10,
        });
        const state = { balance: 50_800, tradingDays: 8 };
        expect(
            fromState(inputs, { ...state, elapsedDays: 8 }).evalPassProbability,
        ).toBe(1);
        expect(
            fromState(inputs, { ...state, elapsedDays: 9 }).timeoutProbability,
        ).toBe(1);
        expect(() => fromState(inputs, { ...state, elapsedDays: 10 })).toThrow(
            'noSessionInHorizon',
        );
    });

    it('refuses inputs the file already carries', () => {
        const inputs = simInputs(moneyPlan(), {
            idleDayProbability: 0.2,
            replay: steadyReplay(1),
        });
        expect(() => fromState(inputs)).toThrow(
            'idleDayProbability cannot be combined with a trade replay',
        );
    });
});
