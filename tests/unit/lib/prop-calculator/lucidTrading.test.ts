import { describe, expect, it } from 'vitest';

import {
    contractLimitAt,
    ContractLimitKind,
    DailyLossLimitKind,
    DailyLossLimitShape,
    describeDailyLossLimit,
    DrawdownKind,
    evalContractLimit,
    FirmId,
    LucidVariant,
    maxContractsAt,
    PayoutEvaluationKind,
    PayoutGate,
    PlanAvailability,
    resolveDailyLossLimit,
    tierContextFromProfits,
    TradingPhase,
} from '~/lib/prop-calculator/core';
import { newFundedCycleTracker } from '~/lib/prop-calculator/core/FundedPayoutCycle';
import { LucidTrading } from '~/lib/prop-calculator/firms/lucid/LucidTrading';

const lucid = new LucidTrading();

function lucidPlan(variant: LucidVariant) {
    const plan = lucid.findPlan({
        accountSize: 50_000,
        firm: FirmId.Lucid,
        variant,
    });
    if (!plan) throw new Error(`lucid ${variant} missing`);
    return plan;
}

const pro = lucidPlan(LucidVariant.Pro);
const flex = lucidPlan(LucidVariant.Flex);

describe('LucidPro recurring per-cycle profit goal (support.lucidtrading.com LucidPro Payouts: $500 at the 50K tier, resets after each payout)', () => {
    it('models the confirmed $500 figure instead of leaving the field unset', () => {
        expect(pro.minPayoutProfitPerCycle).toBe(500);
    });

    it('sets the funded consistency rule to the 40% confirmed by both the marketing page and an independent third-party verifier', () => {
        expect(pro.fundedConsistencyRule()?.maxBestDayShare).toBe(0.4);
    });

    it('denies a payout after the first when cycle profit is below the $500 goal, even with ample cushion room and a full ladder step available', () => {
        const state = pro.initialState();
        state.balance = state.startingBalance + 10_000;
        state.threshold = state.startingBalance + 100;
        state.thresholdLocked = true;
        state.qualifyingDays = 999;
        const tracker = newFundedCycleTracker(state);
        tracker.payoutsIssued = 1;
        tracker.lastPayoutBalance = state.balance - 200;
        tracker.qualifyingDaysAtLastPayout = 0;

        tracker.recordSessionClose(state);
        const payout = tracker.tryPayout({
            minRetainedCushion: 0,
            payoutRequestSize: undefined,
            plan: pro,
            state,
        });

        expect(payout).toBeNull();
    });

    it('clears the gate once cycle profit reaches the $500 goal', () => {
        const state = pro.initialState();
        state.balance = state.startingBalance + 10_000;
        state.threshold = state.startingBalance + 100;
        state.thresholdLocked = true;
        state.qualifyingDays = 999;
        const tracker = newFundedCycleTracker(state);
        tracker.payoutsIssued = 1;
        tracker.lastPayoutBalance = state.balance - 500;
        tracker.qualifyingDaysAtLastPayout = 0;

        tracker.recordSessionClose(state);
        const payout = tracker.tryPayout({
            minRetainedCushion: 0,
            payoutRequestSize: undefined,
            plan: pro,
            state,
        });

        expect(payout).not.toBeNull();
        expect(payout?.debited).toBe(2500);
    });
});

describe("LucidPro first-payout gate (N-83, support.lucidtrading.com 12890092 LucidPro Payouts, re-fetched 2026-09-26: 'There is no fixed payout window, you may request a payout any day after meeting all eligibility criteria')", () => {
    const proNoDll = lucidPlan(LucidVariant.ProNoDll);

    function evaluateFirstPayout(
        plan: typeof pro,
        qualifyingDays: number,
        bestDayProfit: number,
    ) {
        const state = plan.initialState();
        const tracker = newFundedCycleTracker(state);
        state.balance = state.startingBalance + 7000;
        state.qualifyingDays = qualifyingDays;
        tracker.cycleBestDayProfit = bestDayProfit;
        return tracker.evaluatePayout({
            minRetainedCushion: 0,
            payoutRequestSize: undefined,
            plan,
            state,
        });
    }

    it.each([
        ['Pro', pro],
        ['ProNoDll', proNoDll],
    ])(
        '%s has no day gate before the first payout, like LucidDirect',
        (_, plan) => {
            expect(plan.minDaysAfterPassForPayout).toBe(0);
            expect(plan.minDaysAfterPassForPayoutPerCycle).toBeNull();
        },
    );

    it.each([
        ['Pro', 0, pro],
        ['Pro', 2, pro],
        ['ProNoDll', 0, proNoDll],
        ['ProNoDll', 2, proNoDll],
    ])(
        '%s is eligible for a 2000 dollar first payout at %i qualifying days with 7000 dollars of cycle profit and a 2600 dollar (37 percent) best day',
        (_, qualifyingDays, plan) => {
            const evaluation = evaluateFirstPayout(plan, qualifyingDays, 2600);

            expect(evaluation).toMatchObject({
                debited: 2000,
                kind: PayoutEvaluationKind.Eligible,
            });
        },
    );

    it.each([
        ['Pro', pro],
        ['ProNoDll', proNoDll],
    ])(
        '%s still blocks the first payout on the 40 percent funded consistency rule when a 3000 dollar best day is 43 percent of 7000 dollars of the profit since the last payout',
        (_, plan) => {
            expect(evaluateFirstPayout(plan, 0, 3000)).toEqual({
                gate: PayoutGate.FundedConsistency,
                kind: PayoutEvaluationKind.Blocked,
            });
        },
    );

    it("records the 2026-09-14 checkout field 'Days to Payout: 3' as superseded by article 12890092", () => {
        const note = lucid.notes.find((candidate) =>
            candidate.startsWith("LucidPro's minDaysAfterPassForPayout"),
        );

        expect(note).toContain('12890092');
        expect(note).toContain('There is no fixed payout window');
        expect(note).toContain('superseded');
        expect(note).not.toContain('Corrected to 3');
    });
});

describe("LucidFlex net-positive profit requirement applies to every cycle, first payout included (support.lucidtrading.com LucidFlex Payouts: 'positive net profit (even $1) during each payout cycle')", () => {
    it('sets minPayoutProfit to match minPayoutProfitPerCycle ($0.01) rather than leaving the first cycle free', () => {
        expect(flex.minPayoutProfit).toBe(0.01);
        expect(flex.minPayoutProfitPerCycle).toBe(0.01);
    });

    it('denies the very first payout when the cycle broke exactly even', () => {
        const state = flex.initialState();
        state.threshold = state.startingBalance + 100;
        state.thresholdLocked = true;
        state.qualifyingDays = 999;
        state.balance = state.startingBalance + 5000;
        const tracker = newFundedCycleTracker(state);
        tracker.qualifyingDaysAtLastPayout = 0;
        tracker.lastPayoutBalance = state.balance;

        tracker.recordSessionClose(state);
        const payout = tracker.tryPayout({
            minRetainedCushion: 0,
            payoutRequestSize: undefined,
            plan: flex,
            state,
        });

        expect(payout).toBeNull();
    });

    it('allows the first payout once cycle profit is even one cent positive', () => {
        const state = flex.initialState();
        state.threshold = state.startingBalance + 100;
        state.thresholdLocked = true;
        state.qualifyingDays = 999;
        state.balance = state.startingBalance + 6200;
        const tracker = newFundedCycleTracker(state);
        tracker.qualifyingDaysAtLastPayout = 0;
        tracker.lastPayoutBalance = state.balance - 1200;

        tracker.recordSessionClose(state);
        const payout = tracker.tryPayout({
            minRetainedCushion: 0,
            payoutRequestSize: undefined,
            plan: flex,
            state,
        });

        expect(payout).not.toBeNull();
        expect(payout?.debited).toBe(600);
    });
});

describe("LucidFlex funded contract limit scales with simulated profit, unlike the other three plan families (support.lucidtrading.com 'LucidFlex Funded Account Scaling Plan')", () => {
    it('stays flat at 4 mini / 40 micro during eval, matching every other Lucid plan', () => {
        expect(flex.contractLimits?.evalMinis).toBe(4);
        expect(flex.contractLimits?.evalMicros).toBe(40);
    });

    it('ramps 2 -> 3 -> 4 minis (and 20 -> 30 -> 40 micros) as funded simulated profit crosses $1,000 and $2,000', () => {
        const funded = flex.contractLimits?.fundedMinis;
        if (funded?.kind !== ContractLimitKind.Tiered) {
            throw new Error(
                'expected a tiered funded contract limit for LucidFlex',
            );
        }
        expect(maxContractsAt(funded, tierContextFromProfits(0))).toBe(2);
        expect(maxContractsAt(funded, tierContextFromProfits(999))).toBe(2);
        expect(maxContractsAt(funded, tierContextFromProfits(1000))).toBe(3);
        expect(maxContractsAt(funded, tierContextFromProfits(1999))).toBe(3);
        expect(maxContractsAt(funded, tierContextFromProfits(2000))).toBe(4);
        expect(maxContractsAt(funded, tierContextFromProfits(10_000))).toBe(4);

        const fundedMicros = flex.contractLimits?.fundedMicros;
        if (fundedMicros?.kind !== ContractLimitKind.Tiered) {
            throw new Error(
                'expected a tiered funded micro contract limit for LucidFlex',
            );
        }
        expect(maxContractsAt(fundedMicros, tierContextFromProfits(0))).toBe(
            20,
        );
        expect(maxContractsAt(fundedMicros, tierContextFromProfits(2000))).toBe(
            40,
        );
    });

    it('resolves via accountProfit (simulated profit), not raw balance, matching the TopStep tiered-limit convention', () => {
        expect(
            contractLimitAt(
                flex.contractLimits,
                TradingPhase.Funded,
                false,
                tierContextFromProfits(1500),
            ),
        ).toBe(3);
        expect(evalContractLimit(flex.contractLimits, false)).toBe(4);
    });
});

describe("LucidPro/LucidFlex purchasable Daily Loss Limit toggle (live-verified 2026-09-14 via lucidtrading.com checkout/rules pages: OFF or ON at $1,200; turning DLL OFF costs $20 more on Pro and $10 more on Flex, per lucidtrading.com's own pricing-engine config)", () => {
    const proNoDll = lucidPlan(LucidVariant.ProNoDll);
    const flexDll = lucidPlan(LucidVariant.FlexDll);

    it('ProNoDll has no eval DLL, matching the OFF checkout choice', () => {
        expect(
            describeDailyLossLimit(proNoDll.evalDailyLossLimit),
        ).toStrictEqual({ kind: DailyLossLimitShape.None });
    });

    it("ProNoDll has no funded DLL at all, even once the drawdown floor locks: pro.md's own Sim Funded table states the Off configuration's Daily Loss Limit as 'Off: none' with no post-lock-scaling clause, unlike the On configuration which keeps Pro's 60%-of-peak LucidScale DLL", () => {
        expect(
            describeDailyLossLimit(proNoDll.fundedDailyLossLimit),
        ).toStrictEqual({ kind: DailyLossLimitShape.None });
        expect(
            resolveDailyLossLimit(proNoDll.fundedDailyLossLimit, {
                isThresholdLocked: false,
                peakDayCloseProfit: 4000,
                peakIntradayProfit: null,
                profit: 4000,
                sessionOpenProfit: 4000,
            }),
        ).toBeNull();
        expect(
            resolveDailyLossLimit(proNoDll.fundedDailyLossLimit, {
                isThresholdLocked: true,
                peakDayCloseProfit: 4000,
                peakIntradayProfit: null,
                profit: 4000,
                sessionOpenProfit: 4000,
            }),
        ).toBeNull();
    });

    it('ProNoDll (DLL off, +$20 add-on) costs $25 more than Pro (DLL on, -$5 promo) on both eval and reset but shares every other rule', () => {
        expect(pro.fees.oneTimeEval).toBe(167);
        expect(proNoDll.fees.oneTimeEval).toBe(192);
        expect(pro.fees.reset).toBe(115);
        expect(proNoDll.fees.reset).toBe(140);
        expect(proNoDll.profitTarget).toBe(pro.profitTarget);
        expect(proNoDll.drawdown.amount).toBe(pro.drawdown.amount);
        expect(proNoDll.minDaysAfterPassForPayout).toBe(
            pro.minDaysAfterPassForPayout,
        );
        expect(proNoDll.minPayoutProfitPerCycle).toBe(
            pro.minPayoutProfitPerCycle,
        );
    });

    it('FlexDll applies a flat $1,200 DLL to eval', () => {
        expect(
            describeDailyLossLimit(flexDll.evalDailyLossLimit),
        ).toStrictEqual({ amount: 1200, kind: DailyLossLimitShape.Fixed });
    });

    it('FlexDll has no LucidScale scaling component, unlike Pro/ProNoDll; the funded DLL inherits the same flat $1,200 rule the whole time', () => {
        expect(flexDll.fundedDailyLossLimit.kind).toBe(DailyLossLimitKind.Flat);
        expect(
            describeDailyLossLimit(flexDll.fundedDailyLossLimit),
        ).toStrictEqual({ amount: 1200, kind: DailyLossLimitShape.Fixed });
    });

    it('FlexDll (DLL on, -$5 promo) costs $15 less than Flex (DLL off, +$10 add-on) on both eval and reset but shares every other rule', () => {
        expect(flexDll.fees.oneTimeEval).toBe(131);
        expect(flex.fees.oneTimeEval).toBe(146);
        expect(flexDll.fees.reset).toBe(90);
        expect(flex.fees.reset).toBe(105);
        expect(flexDll.profitTarget).toBe(flex.profitTarget);
        expect(flexDll.drawdown.amount).toBe(flex.drawdown.amount);
        expect(flexDll.minDaysAfterPassForPayout).toBe(
            flex.minDaysAfterPassForPayout,
        );
        expect(flexDll.minPayoutProfitPerCycle).toBe(
            flex.minPayoutProfitPerCycle,
        );
    });

    it('Flex (the no-DLL default) is unaffected by the new variants', () => {
        expect(describeDailyLossLimit(flex.evalDailyLossLimit)).toStrictEqual({
            kind: DailyLossLimitShape.None,
        });
        expect(describeDailyLossLimit(flex.fundedDailyLossLimit)).toStrictEqual(
            { kind: DailyLossLimitShape.None },
        );
    });
});

describe('LucidDaily (live-verified 2026-09-14 from lucidtrading.com plan-card markup): four independent drawdown-type x DLL-toggle variants', () => {
    const dailyEod = lucidPlan(LucidVariant.DailyEod);
    const dailyEodDll = lucidPlan(LucidVariant.DailyEodDll);
    const dailyIntraday = lucidPlan(LucidVariant.DailyIntraday);
    const dailyIntradayDll = lucidPlan(LucidVariant.DailyIntradayDll);

    it('matches the live-verified core numbers on every variant', () => {
        for (const plan of [
            dailyEod,
            dailyEodDll,
            dailyIntraday,
            dailyIntradayDll,
        ]) {
            expect(plan.profitTarget).toBe(3000);
            expect(plan.drawdown.amount).toBe(2000);
            expect(plan.evalConsistencyRule()?.maxBestDayShare).toBe(0.4);
            expect(plan.fundedConsistencyRule()).toBeNull();
            expect(plan.minDaysAfterPassForPayout).toBe(0);
        }
    });

    it('EOD and Intraday are separately priced base products; the DLL ON promo takes $5 off and the OFF add-on adds $20, on eval and reset alike', () => {
        expect(dailyEodDll.fees.oneTimeEval).toBe(160);
        expect(dailyEodDll.fees.reset).toBe(110);
        expect(dailyEod.fees.oneTimeEval).toBe(185);
        expect(dailyEod.fees.reset).toBe(135);

        expect(dailyIntradayDll.fees.oneTimeEval).toBe(131);
        expect(dailyIntradayDll.fees.reset).toBe(90);
        expect(dailyIntraday.fees.oneTimeEval).toBe(156);
        expect(dailyIntraday.fees.reset).toBe(115);
    });

    it('has a $0.01 recurring per-cycle profit floor and a $2,100-above-start payout buffer, matching LucidFlex and LucidPro rather than no floor at all', () => {
        for (const plan of [
            dailyEod,
            dailyEodDll,
            dailyIntraday,
            dailyIntradayDll,
        ]) {
            expect(plan.minPayoutProfit).toBe(0.01);
            expect(plan.minPayoutProfitPerCycle).toBe(0.01);
            expect(plan.payoutBuffer).not.toBeNull();
            expect(
                plan.payoutBuffer?.requiredBalance(
                    plan.accountSize,
                    plan.fundedDrawdown.amount,
                ),
            ).toBe(52_100);
        }
    });

    it('the drawdown-type toggle picks a genuinely different DrawdownStrategy', () => {
        expect(dailyEod.drawdown.kind).toBe(DrawdownKind.EodTrailing);
        expect(dailyEodDll.drawdown.kind).toBe(DrawdownKind.EodTrailing);
        expect(dailyIntraday.drawdown.kind).toBe(DrawdownKind.IntradayTrailing);
        expect(dailyIntradayDll.drawdown.kind).toBe(
            DrawdownKind.IntradayTrailing,
        );
    });

    it('the DLL toggle applies independently of the drawdown-type toggle', () => {
        expect(
            describeDailyLossLimit(dailyEod.evalDailyLossLimit),
        ).toStrictEqual({ kind: DailyLossLimitShape.None });
        expect(
            describeDailyLossLimit(dailyIntraday.evalDailyLossLimit),
        ).toStrictEqual({ kind: DailyLossLimitShape.None });
        expect(
            describeDailyLossLimit(dailyEodDll.evalDailyLossLimit),
        ).toStrictEqual({ amount: 1200, kind: DailyLossLimitShape.Fixed });
        expect(
            describeDailyLossLimit(dailyIntradayDll.evalDailyLossLimit),
        ).toStrictEqual({ amount: 1200, kind: DailyLossLimitShape.Fixed });
    });

    it('has the confirmed 4 mini / 40 micro contract limit, both eval and funded', () => {
        for (const plan of [dailyEod, dailyEodDll]) {
            expect(plan.contractLimits?.evalMinis).toBe(4);
            expect(plan.contractLimits?.evalMicros).toBe(40);
            const funded = plan.contractLimits?.fundedMinis;
            if (funded?.kind !== ContractLimitKind.Flat) {
                throw new Error(
                    'expected a flat funded contract limit for LucidDaily',
                );
            }
            expect(funded.maxContracts).toBe(4);
        }
    });
});

describe('LucidDirect (live-verified 2026-09-14 from lucidtrading.com plan-card markup)', () => {
    const direct = lucidPlan(LucidVariant.Direct);

    it("sets minDaysAfterPassForPayout to 0, not 5, per LucidDirect's own Payout Objectives article stating there is no fixed payout window", () => {
        expect(direct.minDaysAfterPassForPayout).toBe(0);
    });

    it('has the confirmed 4 mini / 40 micro contract limit, both eval and funded', () => {
        expect(direct.contractLimits?.evalMinis).toBe(4);
        expect(direct.contractLimits?.evalMicros).toBe(40);
        const funded = direct.contractLimits?.fundedMinis;
        if (funded?.kind !== ContractLimitKind.Flat) {
            throw new Error(
                'expected a flat funded contract limit for LucidDirect',
            );
        }
        expect(funded.maxContracts).toBe(4);
    });
});

describe('Every Lucid plan now carries the live-confirmed 4 mini / 40 micro contract limit', () => {
    it('sets contractLimits on every registered Lucid plan except LucidMaxx, whose Max Contracts is genuinely unconfirmed by any source', () => {
        for (const plan of lucid.plans) {
            if (plan.label.includes('LucidMaxx')) {
                expect(plan.contractLimits).toBeNull();
                continue;
            }
            expect(plan.contractLimits).not.toBeNull();
        }
    });
});

describe('LucidMaxx availability (N-11, live-confirmed 2026-09-23 on support.lucidtrading.com LucidMaxx Overview: invited by the Lucid risk team, no public purchase option)', () => {
    it('is call-up only and not purchasable', () => {
        const plan = lucidPlan(LucidVariant.Maxx);
        expect(plan.availability).toBe(PlanAvailability.CallUpOnly);
        expect(plan.isPurchasable).toBe(false);
    });

    it('leaves every other Lucid plan purchasable', () => {
        const others = lucid.plans.filter(
            (plan) =>
                'variant' in plan.id && plan.id.variant !== LucidVariant.Maxx,
        );
        expect(others.length).toBeGreaterThan(0);
        expect(others.every((plan) => plan.isPurchasable)).toBe(true);
    });
});
