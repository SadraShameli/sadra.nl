import { describe, expect, it } from 'vitest';

import {
    DailyLossLimitKind,
    DrawdownKind,
    FirmId,
    type Plan,
    RetryKind,
    VestVariant,
} from '~/lib/prop-calculator/core';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';
import { ALL_FIRMS, findFirm } from '~/lib/prop-calculator/firms';
import { VestMarkets } from '~/lib/prop-calculator/firms/vest/VestMarkets';

const ACCOUNT_SIZE = 50_000;

function vestPlan(variant: VestVariant): Plan {
    const found = new VestMarkets().findPlan({
        accountSize: ACCOUNT_SIZE,
        firm: FirmId.Vest,
        variant,
    });
    if (!found) throw new Error(`Vest ${variant} 50K plan not found`);
    return found;
}

const CATALOG: readonly (readonly [VestVariant, number, number, number])[] = [
    [VestVariant.Dd6Dll3Target10Split95, 530, 3000, 5000],
    [VestVariant.Dd8Dll3Target5Split95, 1140, 4000, 2500],
    [VestVariant.Dd8Dll3Target10Split80, 560, 4000, 5000],
    [VestVariant.Dd8Dll3Target10Split95, 710, 4000, 5000],
    [VestVariant.Dd8Dll3Target15Split95, 570, 4000, 7500],
    [VestVariant.Dd8Dll3Target20Split95, 440, 4000, 10_000],
    [VestVariant.Dd8NoDllTarget10Split95, 1570, 4000, 5000],
];

describe('Vest Markets 50K 1-Step plans', () => {
    it('is registered with every catalog variant', () => {
        expect(findFirm(FirmId.Vest)).toBeInstanceOf(VestMarkets);
        expect(
            ALL_FIRMS.filter((firm) => firm.id === FirmId.Vest),
        ).toHaveLength(1);
        expect(new VestMarkets().plans).toHaveLength(CATALOG.length);
    });

    it.each(CATALOG)(
        '%s costs the catalog price, rebuys on a breach and has no subscription',
        (variant, price, drawdown, target) => {
            const plan = vestPlan(variant);
            expect(plan.fees.oneTimeEval).toBe(price);
            expect(plan.fees.reset).toBe(price);
            expect(plan.fees.retry).toBe(RetryKind.Rebuy);
            expect(plan.fees.activation).toBe(0);
            expect(plan.fees.monthlySubscription).toBe(0);
            expect(plan.drawdown.amount).toBe(drawdown);
            expect(plan.profitTarget).toBe(target);
            expect(plan.maxFundedAccounts).toBe(10);
            expect(plan.consistency).toBeNull();
            expect(plan.minTradingDays).toBe(0);
        },
    );

    it('keeps a static floor at the start minus the drawdown in both phases, and a win never moves it', () => {
        const plan = vestPlan(VestVariant.Dd8Dll3Target10Split95);
        for (const phase of [TradingPhase.Eval, TradingPhase.Funded]) {
            const drawdown = plan.drawdownFor(phase);
            expect(drawdown.kind).toBe(DrawdownKind.Static);
            const state = plan.initialState();
            expect(state.threshold).toBe(ACCOUNT_SIZE - 4000);
            state.balance += 3000;
            drawdown.onTrade(state, 3000);
            drawdown.onDayClose(state);
            expect(state.threshold).toBe(ACCOUNT_SIZE - 4000);
            expect(state.thresholdLocked).toBe(false);
        }
    });

    it('closes an account whose equity reaches the floor, so a capped last loss frees the slot', () => {
        const plan = vestPlan(VestVariant.Dd8Dll3Target10Split95);
        const state = plan.initialState();
        state.balance = ACCOUNT_SIZE - 4000 + 0.01;
        expect(plan.isBust(state, TradingPhase.Funded)).toBe(false);
        state.balance = ACCOUNT_SIZE - 4000;
        expect(plan.isBust(state, TradingPhase.Funded)).toBe(true);
    });

    it('terminates on a $1,500 day loss where a daily limit was bought, and has none otherwise', () => {
        const withDll = vestPlan(VestVariant.Dd8Dll3Target10Split95);
        for (const phase of [TradingPhase.Eval, TradingPhase.Funded]) {
            expect(withDll.dailyLossLimitFor(phase)).toEqual({
                amount: 1500,
                kind: DailyLossLimitKind.Flat,
            });
            expect(withDll.isDailyLossLimitTerminating(phase)).toBe(true);
        }
        const state = withDll.initialState();
        state.balance -= 1500;
        state.todayPnL = -1500;
        expect(withDll.isBust(state, TradingPhase.Eval)).toBe(true);

        const noDll = vestPlan(VestVariant.Dd8NoDllTarget10Split95);
        expect(noDll.dailyLossLimitFor(TradingPhase.Funded)).toEqual({
            kind: DailyLossLimitKind.None,
        });
        expect(noDll.isDailyLossLimitTerminating(TradingPhase.Funded)).toBe(
            false,
        );
    });

    it('pays the plan split on every claim with no day gate or minimum', () => {
        expect(
            vestPlan(VestVariant.Dd8Dll3Target10Split95).payoutFromProfit(
                1000,
                0,
            ),
        ).toBeCloseTo(950);
        expect(
            vestPlan(VestVariant.Dd8Dll3Target10Split80).payoutFromProfit(
                1000,
                3,
            ),
        ).toBeCloseTo(800);
        const plan = vestPlan(VestVariant.Dd8Dll3Target10Split95);
        expect(plan.minDaysAfterPassForPayout).toBe(0);
        expect(plan.defaultRetainedCushion()).toBe(4000);
    });
});
