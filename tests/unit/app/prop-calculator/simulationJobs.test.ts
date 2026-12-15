import { expect, it } from 'vitest';

import { defaultCalculatorState } from '~/app/(app)/prop-calculator/_components/calculatorReducer';
import { buildStressScenarios } from '~/app/(app)/prop-calculator/_components/ruleStressScenarios';
import { buildSimInputs } from '~/app/(app)/prop-calculator/_components/useCalculator';
import { packInputs } from '~/app/(app)/prop-calculator/_workers/simulationInputs';
import { simulationJobs } from '~/app/(app)/prop-calculator/_workers/simulationJobs';
import { ALL_FIRMS, simulate } from '~/lib/prop-calculator';
import { simulatePortfolioTimeline } from '~/lib/prop-calculator/portfolioTimeline';

it('matches every seeded output across the structured clone boundary', () => {
    const inputs = buildSimInputs({
        ...defaultCalculatorState(),
        trials: 24,
    });
    const packed = structuredClone(packInputs(inputs));
    expect(structuredClone(simulationJobs.base(packed))).toEqual(
        simulate(inputs),
    );
});

it('preserves ordering, plan choices, seed, opt-ins and discounts in batches', () => {
    const defaults = defaultCalculatorState();
    const inputs = ALL_FIRMS.flatMap((firm) => firm.plans.slice(0, 1)).map(
        (plan, index) =>
            buildSimInputs({
                ...defaults,
                evalDiscountPercent: 10,
                plan,
                seed: index + 10,
                takesFundedReset: true,
                takesOneTimeEarlyWithdrawal: true,
                trials: 12,
            }),
    );
    expect(inputs.length).toBeGreaterThan(1);
    const packed = structuredClone(inputs.map((input) => packInputs(input)));
    expect(structuredClone(simulationJobs.batch(packed))).toEqual(
        inputs.map((input) => simulate(input)),
    );
});

it('keeps stress overrides and reconstructs the original plan before applying them', () => {
    const inputs = buildSimInputs({ ...defaultCalculatorState(), trials: 16 });
    const rows = simulationJobs.stress(structuredClone(packInputs(inputs)));
    expect(structuredClone(rows)).toEqual(
        buildStressScenarios(inputs.plan).map(({ isNoOp, label, plan }) => ({
            isNoOp,
            label,
            out: simulate({ ...inputs, plan }),
        })),
    );
});

it('keeps the cash flow day budget and all timeline outputs', () => {
    const inputs = {
        ...buildSimInputs({ ...defaultCalculatorState(), trials: 16 }),
        accounts: 3,
        dayBudget: 120,
    };
    const packed = structuredClone(packInputs(inputs));
    expect(structuredClone(simulationJobs.cashFlow(packed))).toEqual(
        simulatePortfolioTimeline(inputs),
    );
});

it('rejects unknown plan references without substituting a default', () => {
    const input = packInputs(buildSimInputs(defaultCalculatorState()));
    expect(() =>
        simulationJobs.base({
            ...input,
            reference: { ...input.reference, planSerial: 'missing' },
        }),
    ).toThrow('unavailable');
});

it('rejects mismatched rules even when the plan ID still resolves', () => {
    const input = packInputs(buildSimInputs(defaultCalculatorState()));
    expect(() => simulationJobs.base({ ...input, rules: 'different' })).toThrow(
        'plan rules',
    );
});
