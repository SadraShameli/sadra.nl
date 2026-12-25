import { expect, it } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    buildLiveToolModel,
    LiveToolStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/live/liveToolModel';
import { buildStressScenarios } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ruleStressScenarios';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import {
    packInputs,
    unpackInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import {
    answerSimulation,
    simulationJobs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationJobs';
import { errorText } from '~/lib/i18n/ErrorText';
import {
    ALL_FIRMS,
    dollars,
    InstrumentSymbol,
    simulate,
    simulateLiveAccount,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { DayStopRuleKind, PolicySizing } from '~/lib/prop-calculator/core';
import { serializePlanRules } from '~/lib/prop-calculator/describe';
import { bankrollRiskFigures } from '~/lib/prop-calculator/economics';
import { simulatePortfolioTimeline } from '~/lib/prop-calculator/portfolioTimeline';

it('matches every seeded output across the structured clone boundary', () => {
    const inputs = buildSimInputs({
        ...defaultCalculatorState(),
        trials: 24,
    });
    const packed = structuredClone(packInputs(inputs));
    expect(structuredClone(simulationJobs.base(packed))).toStrictEqual(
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
    expect(structuredClone(simulationJobs.batch(packed))).toStrictEqual(
        inputs.map((input) => simulate(input)),
    );
});

it('keeps stress overrides and reconstructs the original plan before applying them', () => {
    const inputs = buildSimInputs({ ...defaultCalculatorState(), trials: 16 });
    const rows = simulationJobs.stress(structuredClone(packInputs(inputs)));
    expect(structuredClone(rows)).toStrictEqual(
        buildStressScenarios(inputs.plan).map(({ isNoOp, kind, plan }) => ({
            isNoOp,
            kind,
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
    expect(structuredClone(simulationJobs.cashFlow(packed))).toStrictEqual(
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
    ).toThrow(errorText('propTools.simulation.planUnavailable'));
});

it('rejects mismatched rules even when the plan ID still resolves', () => {
    const input = packInputs(buildSimInputs(defaultCalculatorState()));
    expect(() => simulationJobs.base({ ...input, rules: 'different' })).toThrow(
        errorText('propTools.simulation.planRulesChanged'),
    );
});

it('reconstructs every registered plan for every combination of opt-ins', () => {
    for (const firm of ALL_FIRMS)
        for (const original of firm.plans) {
            for (const isTakesFundedReset of [false, true])
                for (const isTakesOneTimeEarlyWithdrawal of [false, true]) {
                    const plan = withPlanOptIns(original, {
                        takesFundedReset: isTakesFundedReset,
                        takesOneTimeEarlyWithdrawal:
                            isTakesOneTimeEarlyWithdrawal,
                    });
                    const restored = unpackInputs(
                        structuredClone(packInputs({ plan })),
                    );
                    expect(serializePlanRules(restored.plan)).toBe(
                        serializePlanRules(plan),
                    );
                }
        }
});

it('keeps ladder, daily stop, per-entry sizing, copies and sensitivity results', () => {
    const inputs = buildSimInputs({ ...defaultCalculatorState(), trials: 24 });
    const dayStop = { k: 2, kind: DayStopRuleKind.AfterKLosses } as const;
    const ladder = {
        ladder: [80, 100],
        maxLossesPerDay: 2,
        sizing: PolicySizing.ContractCapped,
        stopRule: dayStop,
    };
    const entries = [5, 10].map((stopPoints, index) => ({
        ...inputs,
        copyAccounts: index + 1,
        dayStop,
        evalDayPolicy: ladder,
        instrument: InstrumentSymbol.MNQ,
        stopPoints,
    }));
    const packed = structuredClone(entries.map((entry) => packInputs(entry)));
    expect(structuredClone(simulationJobs.batch(packed))).toStrictEqual(
        entries.map((entry) => simulate(entry)),
    );
    const input = packInputs(inputs);
    const results = simulationJobs.sensitivity({
        input,
        ratios: [1, 2],
        winrates: [0.3, 0.5],
    });
    expect(results).toStrictEqual(
        [0.3, 0.5].flatMap((winrate) =>
            [1, 2].map((rr) => {
                const out = simulate({ ...inputs, rrRatio: rr, winrate });
                return {
                    evalPass: out.evalPassProbability,
                    evPerAttempt: out.expectedNetPerAttempt,
                    fundedSurvival: out.fundedSurvivalProbability,
                    monthlyNet: out.expectedMonthlyNet,
                    rr,
                    trials: inputs.trials,
                    winrate,
                };
            }),
        ),
    );
});

it('computes the same optimal-risk bankroll figures after transport', () => {
    const inputs = buildSimInputs({ ...defaultCalculatorState(), trials: 32 });
    const accountSize = inputs.plan.accountSize;
    const bankroll = dollars(5000);
    const riskPct = (inputs.riskPerTrade / accountSize) * 100;
    const input = packInputs(inputs);
    const out = simulate(inputs);
    const result = simulationJobs.optimal(
        structuredClone({
            accountSize,
            bankroll,
            levels: [{ input, riskPct }],
        }),
    );
    expect(structuredClone(result)).toStrictEqual([
        {
            accountSize,
            bankroll: bankrollRiskFigures(out, bankroll, inputs.seed),
            out,
            riskPct,
        },
    ]);
});

it('rebuilds live inputs with the original payout policy', () => {
    const plans = ALL_FIRMS.flatMap((firm) => firm.plans);
    for (const plan of plans) {
        const inputs = {
            idleDayProbability: 0,
            instrument: InstrumentSymbol.NQ,
            payoutRequestSize: null,
            plan,
            rrRatio: 2,
            seed: 1,
            stopPoints: 10,
            tradesPerDay: 4,
            trials: 100,
            winrate: 0.4,
        };
        const model = buildLiveToolModel(inputs, DEFAULT_RULEBOOK);
        if (model.status !== LiveToolStatus.Modeled) continue;
        const request = structuredClone({
            input: packInputs(inputs),
            payout: DEFAULT_RULEBOOK.payout,
        });
        expect(structuredClone(simulationJobs.live(request))).toStrictEqual(
            simulateLiveAccount(model.simInputs),
        );
        return;
    }
    throw new Error('No live model was tested');
});

it('returns the original engine message and job identifier on failure', () => {
    const input = packInputs(buildSimInputs(defaultCalculatorState()));
    expect(
        answerSimulation({
            id: 42,
            input: { ...input, rules: 'mismatch' },
            job: 'base',
        }),
    ).toStrictEqual({
        id: 42,
        message: errorText('propTools.simulation.planRulesChanged'),
        ok: false,
    });
});

it('rejects function-backed policies before posting uncloneable input', () => {
    const inputs = buildSimInputs(defaultCalculatorState());
    const evalDayPolicy = {
        computeRisk: () => 100,
        ladder: [100],
        maxLossesPerDay: null,
        sizing: PolicySizing.WholeContracts,
        stopRule: { kind: DayStopRuleKind.None },
    } as const;
    expect(() => packInputs({ ...inputs, evalDayPolicy })).toThrow('function');
});
