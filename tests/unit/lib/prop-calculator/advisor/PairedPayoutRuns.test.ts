import { describe, expect, it } from 'vitest';

import {
    buildEnginePolicy,
    DEFAULT_RULEBOOK,
    type DocumentedPolicySpec,
    fundedCycleSeedFromTracker,
    toSimInputs,
} from '~/lib/prop-calculator/advisor';
import {
    comparePayoutRuns,
    isClearlyAboveZero,
    type PairedPayoutRun,
    pairedPayoutRunOf,
} from '~/lib/prop-calculator/advisor/PairedPayoutRuns';
import {
    ApexVariant,
    FirmId,
    newFundedCycleTracker,
    TradingPhase,
} from '~/lib/prop-calculator/core';
import { findFirm } from '~/lib/prop-calculator/firms';
import {
    type FundedSimStart,
    type SimInputs,
    simulate,
} from '~/lib/prop-calculator/simulator';
import { mean } from '~/lib/prop-calculator/stats';

const plan = findFirm(FirmId.Apex)?.findPlan({
    accountSize: 50_000,
    firm: FirmId.Apex,
    variant: ApexVariant.Eod,
});
if (plan === undefined) throw new Error('Apex EOD 50K plan not found');
const apex = plan;

const SEEDS = Array.from({ length: 30 }, (_, index) => 1000 + index);
const SMALL = 500;
const LARGE = 1000;
const SPREAD_MARGIN = 0.35;

const { policy: enginePolicy } = buildEnginePolicy({
    fundedHorizonDays: 60,
    plan: apex,
    rulebook: DEFAULT_RULEBOOK,
});

function fundedStart(): FundedSimStart {
    const state = apex.initialState();
    apex.beginFundedPhase(state);
    state.balance = state.startingBalance + 800;
    state.qualifyingDays = 5;
    state.tradingDays = 5;
    return {
        phase: TradingPhase.Funded,
        seed: fundedCycleSeedFromTracker(
            apex,
            state,
            newFundedCycleTracker(state),
        ),
        state,
    };
}

function inputsAt(size: number, seed: number): SimInputs {
    const spec: DocumentedPolicySpec = {
        enginePolicy: { ...enginePolicy, payoutRequestOverride: size },
        rulebook: DEFAULT_RULEBOOK,
        run: { maxEvalDays: 60, seed, trials: 150 },
    };
    return toSimInputs(apex, spec);
}

function runOf(cash: readonly number[]): PairedPayoutRun {
    return {
        bust: { influences: [[0, 0, 0, 0]], value: 0 },
        cash: { influences: [cash], value: mean(cash) },
    };
}

function spreadOf(values: readonly number[]): number {
    const center = mean(values);
    return Math.sqrt(
        values.reduce((sum, value) => sum + (value - center) ** 2, 0) /
            (values.length - 1),
    );
}

describe('two payout sizes are compared on the same market, trial by trial (PT-32)', () => {
    it.each([
        ['a new account', false],
        ['an account in its funded phase', true],
    ])(
        'states an error that matches the spread of the gap over 30 seeds: %s',
        (_name, isFromState) => {
            const comparisons = SEEDS.map((seed) => {
                const [small, large] = [SMALL, LARGE].map((size) => {
                    const inputs = inputsAt(size, seed);
                    return pairedPayoutRunOf(
                        isFromState
                            ? { ...inputs, start: fundedStart() }
                            : inputs,
                    );
                });
                if (small === undefined || large === undefined) {
                    throw new Error('expected two runs');
                }
                return comparePayoutRuns(large, small);
            });
            for (const key of ['cash', 'bust'] as const) {
                const spread = spreadOf(
                    comparisons.map((comparison) => comparison[key].gap),
                );
                const stated = mean(
                    comparisons.map(
                        (comparison) => comparison[key].standardError ?? NaN,
                    ),
                );

                expect(spread).toBeGreaterThan(0);
                expect(stated / spread).toBeGreaterThan(1 - SPREAD_MARGIN);
                expect(stated / spread).toBeLessThan(1 + SPREAD_MARGIN);
            }
        },
        60_000,
    );

    it('tells a steady lead from one that scatters around zero', () => {
        const base = [0, 1000, 5000, 200];
        const steady = comparePayoutRuns(
            runOf([100, 1101, 5100, 301]),
            runOf(base),
        );
        const scattered = comparePayoutRuns(
            runOf([1000, 100, 1000, 100]),
            runOf([0, 1000, 0, 1000]),
        );

        expect(isClearlyAboveZero(steady.cash)).toBe(true);
        expect(isClearlyAboveZero(scattered.cash)).toBe(false);
    });

    it('keeps every figure of a normal run with a fixed seed', () => {
        const inputs = inputsAt(SMALL, 7);

        expect(simulate({ ...inputs, isPairedByTrial: false })).toEqual(
            simulate(inputs),
        );
        expect(
            simulate({ ...inputs, isPairedByTrial: true }).finalBalances,
        ).not.toEqual(simulate(inputs).finalBalances);
    });
});
