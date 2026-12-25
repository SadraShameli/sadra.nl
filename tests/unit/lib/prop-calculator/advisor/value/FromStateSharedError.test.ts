import { describe, expect, it } from 'vitest';

import {
    findFirm,
    FirmId,
    MffuVariant,
    type Plan,
} from '~/lib/prop-calculator';
import {
    buildEnginePolicy,
    DEFAULT_RULEBOOK,
    type DocumentedPolicySpec,
} from '~/lib/prop-calculator/advisor';
import {
    CreditBasis,
    evalStartAccount,
    freshFundedAccount,
    requireValue,
    valueAfterPass,
    valueAtState,
    valueGap,
} from '~/lib/prop-calculator/advisor/value';
import { mean, standardDeviation } from '~/lib/prop-calculator/stats';

const SEEDS = Array.from({ length: 24 }, (_, index) => 1000 + index * 77);
const TRIALS = 200;

function builderPlan(): Plan {
    const plan = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.Builder,
    });
    if (plan === undefined) throw new Error('MFF Builder plan missing');
    return plan;
}

function specOf(plan: Plan, seed: number): DocumentedPolicySpec {
    const { policy } = buildEnginePolicy({
        fundedHorizonDays: 60,
        plan,
        rulebook: DEFAULT_RULEBOOK,
    });
    return {
        enginePolicy: policy,
        rulebook: DEFAULT_RULEBOOK,
        run: { maxEvalDays: 60, seed, trials: TRIALS },
    };
}

describe('the standard error of a value from the account state', () => {
    const plan = builderPlan();
    const runs = SEEDS.map((seed) => {
        const spec = specOf(plan, seed);
        return {
            funded: requireValue(valueAtState(freshFundedAccount(plan), spec)),
            start: requireValue(valueAtState(evalStartAccount(plan), spec)),
        };
    });

    it('covers the spread between seeds, because the replacement accounts are priced by a simulation too', () => {
        const values = runs.map(({ start }) => start.creditFree.value);
        const stated = mean(
            runs.map(({ start }) => start.creditFree.standardError ?? 0),
        );
        const ratio = standardDeviation(values) / stated;
        expect(ratio).toBeGreaterThan(0.6);
        expect(ratio).toBeLessThan(1.5);
        const own = mean(
            runs.map(({ start }) => start.sharedError?.creditFree.own ?? 0),
        );
        expect(standardDeviation(values) / own).toBeGreaterThan(1.5);
    });

    it('covers the spread of a gap between two states without counting their shared replacement run twice', () => {
        const gaps = runs.map(({ funded, start }) =>
            valueGap(start, funded, CreditBasis.CreditFree),
        );
        const stated = mean(gaps.map((gap) => gap.standardError ?? 0));
        const countedTwice = mean(
            runs.map(({ funded, start }) =>
                Math.hypot(
                    funded.creditFree.standardError ?? 0,
                    start.creditFree.standardError ?? 0,
                ),
            ),
        );
        expect(standardDeviation(gaps.map((gap) => gap.value))).toBeLessThan(
            1.5 * stated,
        );
        expect(stated).toBeLessThan(countedTwice);
    });

    it('has a gap error of the own errors only when both states wait equally long for a replacement', () => {
        const [first] = runs;
        if (first === undefined) throw new Error('no run');
        const { start } = first;
        const own = start.sharedError?.creditFree.own ?? 0;
        expect(
            valueGap(start, start, CreditBasis.CreditFree).standardError,
        ).toBeCloseTo(Math.hypot(own, own), 6);
    });
});

describe('valueAfterPass', () => {
    it('is a fresh funded account less the activation fee', () => {
        const plan = findFirm(FirmId.TopStep)?.plans.find(
            ({ fees }) => fees.activation > 0,
        );
        if (plan === undefined) throw new Error('no plan with activation');
        const spec = specOf(plan, 7);
        const funded = requireValue(
            valueAtState(freshFundedAccount(plan), spec),
        );
        expect(valueAfterPass(plan, spec).creditFree.value).toBeCloseTo(
            funded.creditFree.value - plan.fees.activation,
            6,
        );
    });
});
