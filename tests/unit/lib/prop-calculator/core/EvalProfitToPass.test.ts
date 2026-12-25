import { describe, expect, it } from 'vitest';

import { ALL_FIRMS } from '~/lib/prop-calculator';

const ONE_CENT = 0.01;
const BEST_DAYS = [0, 333.33, 1000, 1200, 1500, 1999.99, 2100.07, 2500, 4321.5];

const PLANS = ALL_FIRMS.flatMap((firm) => firm.plans).filter(
    (plan) => !plan.isInstantFunded,
);

describe('Plan.evalProfitToPass', () => {
    it.each(PLANS.map((plan) => [plan.label, plan] as const))(
        'is the least profit %s passes with, but for the cent its own division may round',
        (_, plan) => {
            for (const bestDayProfit of BEST_DAYS) {
                const isPassedAt = (profit: number): boolean =>
                    plan.isPassed({
                        ...plan.initialState(),
                        balance: plan.accountSize + profit,
                        bestDayProfit,
                        tradingDays: 100,
                    });
                const needed = plan.evalProfitToPass(bestDayProfit);
                expect(isPassedAt(needed + ONE_CENT)).toBe(true);
                expect(isPassedAt(needed - ONE_CENT)).toBe(false);
            }
        },
    );
});
