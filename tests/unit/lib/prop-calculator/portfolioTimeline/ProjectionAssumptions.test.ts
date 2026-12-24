import { describe, expect, it } from 'vitest';

import {
    computedDayPolicy,
    dollars,
    findFirm,
    FirmId,
    fraction,
    type Plan,
    PolicySizing,
} from '~/lib/prop-calculator';
import {
    type BankrollTimelineInputs,
    projectionAssumptionsText,
    simulateBankrollTimeline,
    simulatePortfolioTimeline,
} from '~/lib/prop-calculator/portfolioTimeline';

import { ENGINE_TEXT } from '../../../../stubs/engineText';
import {
    TEST_ASSUMPTIONS,
    TEST_ASSUMPTIONS_TEXT,
} from '../fixtures/projectionAssumptions';

function bankrollRun(overrides: Partial<BankrollTimelineInputs> = {}) {
    return simulateBankrollTimeline({
        bankroll: {
            maxConcurrentAccounts: 1,
            monthlyBudget: null,
            payoutLagDays: 0,
            reinvestFraction: fraction(1),
            roundBudget: null,
            startingBankroll: dollars(1000),
        },
        dayBudget: 21,
        maxEvalDays: 21,
        plan: planWhere((plan) => !plan.isInstantFunded),
        riskPerTrade: 400,
        rrRatio: 2,
        seed: 1,
        tradesPerDay: 3,
        trials: 5,
        winrate: 0.4,
        ...overrides,
    }).assumptions;
}

function planWhere(isWanted: (plan: Plan) => boolean): Plan {
    const plan = [FirmId.TopStep, FirmId.Tradeify, FirmId.Mffu]
        .flatMap((firm) => findFirm(firm)?.plans ?? [])
        .find((candidate) => candidate.isPurchasable && isWanted(candidate));
    if (plan === undefined) throw new Error('no such plan');
    return plan;
}

describe('the assumptions a projection ran on', () => {
    it('names one risk, ratio and trade count when both phases trade alike', () => {
        expect(projectionAssumptionsText(ENGINE_TEXT, bankrollRun())).toBe(
            'Assumes a 40.0% win rate, 2:1 reward to risk, $400 risk a trade, up to 3 trades a day, over 21 trading days.',
        );
    });

    it('names both phases where the funded one differs', () => {
        expect(projectionAssumptionsText(ENGINE_TEXT, TEST_ASSUMPTIONS)).toBe(
            TEST_ASSUMPTIONS_TEXT,
        );
        expect(
            projectionAssumptionsText(
                ENGINE_TEXT,
                bankrollRun({
                    fundedRiskPerTrade: 250,
                    fundedRrRatio: 1.5,
                    fundedTradesPerDay: 1,
                }),
            ),
        ).toBe(
            'Assumes a 40.0% win rate, 2:1 reward to risk in the evaluation and 1.5:1 funded, $400 risk a trade in the evaluation and $250 funded, up to 3 trades a day in the evaluation and 1 funded, over 21 trading days.',
        );
    });

    it('lists the rungs of a ladder and says when the risk follows the room left', () => {
        const base = bankrollRun();
        const text = projectionAssumptionsText(ENGINE_TEXT, {
            ...base,
            evaluation: { rewardRisk: 2, risks: [400, 200], tradesPerDay: 2 },
            funded: { rewardRisk: 2, risks: null, tradesPerDay: 2 },
        });
        expect(text).toContain(
            '$400, then $200 risk a trade in the evaluation and a risk that follows the room left funded',
        );
    });

    it('takes the day policy the engine ran, also when it is computed', () => {
        const computed = bankrollRun({
            fundedDayPolicy: computedDayPolicy(
                () => 100,
                2,
                undefined,
                PolicySizing.ContractCapped,
            ),
        });
        expect(computed.funded).toEqual({
            rewardRisk: 2,
            risks: null,
            tradesPerDay: 2,
        });
    });

    it('leaves the evaluation out on a plan that is funded at once', () => {
        const assumptions = bankrollRun({
            fundedRiskPerTrade: 250,
            plan: planWhere((plan) => plan.isInstantFunded),
        });
        expect(assumptions.evaluation).toBeNull();
        expect(projectionAssumptionsText(ENGINE_TEXT, assumptions)).toContain(
            ', $250 risk a trade, ',
        );
    });

    it('says a replay takes its results from the trades and not from a win rate', () => {
        expect(
            projectionAssumptionsText(ENGINE_TEXT, {
                ...bankrollRun(),
                winrate: null,
            }),
        ).toBe(
            'Assumes the results and trade count of your replayed trades, $400 risk a trade, over 21 trading days.',
        );
    });

    it('comes with the portfolio timeline too', () => {
        const { assumptions } = simulatePortfolioTimeline({
            accounts: 1,
            dayBudget: 21,
            maxEvalDays: 21,
            plan: planWhere((plan) => !plan.isInstantFunded),
            riskPerTrade: 400,
            rrRatio: 2,
            seed: 1,
            tradesPerDay: 3,
            trials: 5,
            winrate: 0.4,
        });
        expect(assumptions).toEqual(bankrollRun());
    });
});
