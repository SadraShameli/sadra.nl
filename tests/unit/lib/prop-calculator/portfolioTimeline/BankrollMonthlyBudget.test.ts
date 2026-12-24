import { describe, expect, it } from 'vitest';

import {
    ActivationWindowKind,
    dollars,
    FirmId,
    fraction,
    type Plan,
} from '~/lib/prop-calculator/core';
import { ALL_FIRMS, findFirm } from '~/lib/prop-calculator/firms';
import {
    type BankrollPolicy,
    purchaseOutlookText,
    simulateBankrollTimeline,
} from '~/lib/prop-calculator/portfolioTimeline';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

const BUDGETS = [650, 680, 900, 1250, 1360, 1700, 2000];
const LOSS_NOISE = 0.05;
const MEDIAN_NOISE = 0.1;

function planOf(firmId: FirmId, serial: string): Plan {
    const plan = findFirm(firmId)?.findPlanBySerial(serial);
    if (!plan) throw new Error(`no plan ${serial}`);
    return plan;
}

function projectionOf(
    plan: Plan,
    bankroll: Partial<BankrollPolicy>,
    trials = 120,
) {
    return simulateBankrollTimeline({
        bankroll: {
            maxConcurrentAccounts: null,
            monthlyBudget: null,
            payoutLagDays: 0,
            reinvestFraction: fraction(1),
            roundBudget: null,
            startingBankroll: dollars(5000),
            ...bankroll,
        },
        dayBudget: 180,
        maxEvalDays: 60,
        plan,
        riskPerTrade: 250,
        rrRatio: 2,
        seed: 42,
        tradesPerDay: 4,
        trials,
        winrate: 0.4,
    });
}

describe('a monthly budget keeps the activation of every open evaluation free', () => {
    const apex = planOf(FirmId.Apex, 'apex-50000-eod');
    const topStep = planOf(FirmId.TopStep, 'topstep-50000-standard-standard');
    const alphaZero = planOf(FirmId.AlphaFutures, 'alphafutures-50000-zero');

    it('never gives a worse result for a larger budget', () => {
        const outcomes = BUDGETS.map((budget) => {
            const out = projectionOf(apex, { monthlyBudget: dollars(budget) });
            return {
                loss: out.pFinalNetNegative,
                median: out.cashP50.at(-1) ?? 0,
            };
        });
        for (const [index, outcome] of outcomes.entries()) {
            const best = outcomes.slice(0, index);
            const lowestLoss = Math.min(1, ...best.map(({ loss }) => loss));
            const highestMedian = Math.max(
                0,
                ...best.map(({ median }) => median),
            );
            expect(outcome.loss).toBeLessThanOrEqual(lowestLoss + LOSS_NOISE);
            expect(outcome.median).toBeGreaterThanOrEqual(
                highestMedian * (1 - MEDIAN_NOISE),
            );
        }
    });

    it('buys nothing and says so when a month never covers the activation', () => {
        const out = projectionOf(topStep, { monthlyBudget: dollars(100) }, 20);

        expect(out.cumulativeSpendP90.at(-1)).toBe(0);
        expect(purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy)).toBe(
            'Nothing is bought: $100 a month does not cover the $149 activation, so a pass could never be activated.',
        );
    });

    it.each([
        [
            'the month does not cover the evaluation',
            alphaZero,
            { monthlyBudget: dollars(100) },
            /^Nothing is bought: \$100 a month does not cover the \$[\d,]+ evaluation\.$/,
        ],
        [
            'the cash does not cover the evaluation and its activation',
            apex,
            { startingBankroll: dollars(600) },
            /^Nothing is bought: the \$600 bankroll does not cover the \$680 for the evaluation and activation\.$/,
        ],
        [
            'the round budget does not cover the evaluation and its activation',
            apex,
            { roundBudget: dollars(600) },
            /^Nothing is bought: the \$600 round budget does not cover the \$680 for the evaluation and activation\.$/,
        ],
    ])('buys nothing and says so when %s', (_name, plan, bankroll, text) => {
        const out = projectionOf(plan, bankroll, 20);

        expect(out.cumulativeSpendP90.at(-1)).toBe(0);
        expect(purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy)).toMatch(
            text,
        );
    });

    it('still buys, without a warning, where a kept pass can wait for the next month', () => {
        const out = projectionOf(topStep, { monthlyBudget: dollars(150) }, 100);

        expect(purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy)).toBeNull();
        expect(out.pFinalNetNegative).toBeLessThan(0.2);
    });

    it('knows the waiting rule of every plan with an activation fee', () => {
        const kinds = ALL_FIRMS.flatMap((firm) => firm.plans)
            .filter((plan) => plan.fees.activation > 0 && !plan.isInstantFunded)
            .map((plan) => plan.activationWindow?.kind);

        expect(new Set(kinds)).toEqual(
            new Set([
                ActivationWindowKind.AtLeast,
                ActivationWindowKind.Closes,
                ActivationWindowKind.Kept,
            ]),
        );
    });
});
