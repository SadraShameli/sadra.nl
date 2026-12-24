import { describe, expect, it } from 'vitest';

import {
    dollars,
    FirmId,
    fraction,
    MffuVariant,
    type Plan,
    type PlanId,
    TopStepVariant,
} from '~/lib/prop-calculator/core';
import { findFirm } from '~/lib/prop-calculator/firms';
import {
    type BankrollPolicy,
    type BankrollTimelineResult,
    simulateBankrollTimeline,
} from '~/lib/prop-calculator/portfolioTimeline';

const SEEDS = Array.from({ length: 40 }, (_, index) => index + 1);
const START = 2000;

function planOf(id: PlanId): Plan {
    const plan = findFirm(id.firm)?.findPlan(id);
    if (plan === undefined) throw new Error('plan not found');
    return plan;
}

const rapidEod = planOf({
    accountSize: 50_000,
    firm: FirmId.Mffu,
    variant: MffuVariant.RapidEod,
});
const topStep = planOf({
    accountSize: 50_000,
    firm: FirmId.TopStep,
    variant: TopStepVariant.StandardStandard,
});

const PLANS = [
    { name: 'without an activation fee', plan: rapidEod },
    { name: 'with an activation fee', plan: topStep },
];
const POLICIES: readonly {
    readonly name: string;
    readonly policy: Partial<BankrollPolicy>;
}[] = [
    { name: 'no budget and no capacity', policy: {} },
    {
        name: 'a monthly budget and no capacity',
        policy: { monthlyBudget: dollars(500) },
    },
    { name: 'a capacity and no budget', policy: { maxConcurrentAccounts: 8 } },
    {
        name: 'a capacity, both budgets and a payout lag',
        policy: {
            maxConcurrentAccounts: 2,
            monthlyBudget: dollars(500),
            payoutLagDays: 3,
            reinvestFraction: fraction(0.5),
            roundBudget: dollars(1500),
        },
    },
];
const CASES = PLANS.flatMap((plan) =>
    POLICIES.map((policy) => ({
        name: `${plan.name}, ${policy.name}`,
        plan: plan.plan,
        policy: policy.policy,
    })),
);

function isWholeFeeSum(plan: Plan, spent: number, cards: number): boolean {
    const { activation, monthlySubscription, oneTimeEval, reset } = plan.fees;
    const price = oneTimeEval + monthlySubscription;
    if (reset !== price) throw new Error('expected one price per purchase');
    return Array.from({ length: cards + 1 }, (_, paid) => paid).some((paid) =>
        Number.isSafeInteger((spent - paid * activation) / price),
    );
}

function oneTrial(
    plan: Plan,
    policy: Partial<BankrollPolicy>,
    seed: number,
): BankrollTimelineResult {
    return simulateBankrollTimeline({
        bankroll: {
            maxConcurrentAccounts: null,
            monthlyBudget: null,
            payoutLagDays: 0,
            reinvestFraction: fraction(1),
            roundBudget: null,
            startingBankroll: dollars(START),
            ...policy,
        },
        dayBudget: 120,
        maxEvalDays: 60,
        payoutRequestSize: 500,
        plan,
        riskPerTrade: 300,
        rrRatio: 2,
        seed,
        tradesPerDay: 3,
        trials: 1,
        winrate: 0.45,
    });
}

describe('simulateBankrollTimeline keeps the books straight in every trial', () => {
    it.each(CASES)('$name', ({ plan, policy }) => {
        let paidOut = 0;
        for (const seed of SEEDS) {
            const out = oneTrial(plan, policy, seed);
            for (const [day, cash] of out.cashP50.entries()) {
                const spent = out.cumulativeSpendP50[day] ?? NaN;
                const received = out.payoutP50[day] ?? NaN;
                const withdrawn = out.withdrawnP50[day] ?? NaN;
                expect(START + received - withdrawn - spent).toBeCloseTo(
                    cash,
                    6,
                );
                expect(cash).toBeGreaterThanOrEqual(0);
            }
            const spent = out.cumulativeSpendP50.at(-1) ?? NaN;
            expect(isWholeFeeSum(plan, spent, out.cardsBoughtP50)).toBe(true);
            expect(spent).toBeLessThanOrEqual(policy.roundBudget ?? Infinity);
            for (let month = 0; month * 21 < 120; month++) {
                const from = out.cumulativeSpendP50[month * 21] ?? NaN;
                const to =
                    out.cumulativeSpendP50[Math.min(120, month * 21 + 20)] ??
                    NaN;
                expect(to - from).toBeLessThanOrEqual(
                    policy.monthlyBudget ?? Infinity,
                );
            }
            paidOut += out.payoutP50.at(-1) ?? 0;
        }
        expect(paidOut).toBeGreaterThan(0);
    });
});
