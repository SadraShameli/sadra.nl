import { describe, expect, it } from 'vitest';

import { dpValidationFor } from '~/lib/prop-calculator/advisor/dp';
import {
    DailyLossLimitKind,
    dollars,
    FirmId,
    newFundedCycleTracker,
    PayoutEvaluationKind,
    PayoutGate,
    type Plan,
    PlanAvailability,
    serializePlanId,
    TopStepVariant,
} from '~/lib/prop-calculator/core';
import { TopStep } from '~/lib/prop-calculator/firms/topstep/TopStep';

function secondRequestAt(plan: Plan, profitNow: number) {
    const state = plan.initialState();
    plan.beginFundedPhase(state);
    const tracker = newFundedCycleTracker(state);
    tracker.payoutsIssued = 1;
    tracker.lastPayoutBalance = plan.accountSize + 3000;
    state.balance = plan.accountSize + profitNow;
    state.threshold = plan.accountSize;
    state.thresholdLocked = true;
    state.qualifyingDays = 5;
    return tracker.evaluatePayout({
        minRetainedCushion: 0,
        payoutRequestSize: undefined,
        plan,
        state,
    });
}

function variant(v: TopStepVariant): Plan {
    const plan = new TopStep().findPlan({
        accountSize: 50_000,
        firm: FirmId.TopStep,
        variant: v,
    });
    if (!plan) throw new Error(`TopStep ${v} 50K plan not found`);
    return plan;
}

describe('TopStep DLL add-on variants (live-verified 2026-09-21 against help.topstep.com standard.md/consistency.md)', () => {
    it('the base (no-DLL) variants have no Daily Loss Limit at all, matching the firm default', () => {
        expect(
            variant(TopStepVariant.NoFeeStandard).evalDailyLossLimit,
        ).toEqual({ kind: DailyLossLimitKind.None });
        expect(
            variant(TopStepVariant.StandardConsistency).evalDailyLossLimit,
        ).toEqual({ kind: DailyLossLimitKind.None });
    });

    it.each([
        TopStepVariant.NoFeeStandardDll,
        TopStepVariant.NoFeeConsistencyDll,
        TopStepVariant.StandardStandardDll,
        TopStepVariant.StandardConsistencyDll,
    ])(
        '%s carries the same $1,000 flat DLL from the eval phase into the funded phase unchanged, matching "the DLL is fixed and carried into your XFA when you pass"',
        (v) => {
            const plan = variant(v);
            expect(plan.evalDailyLossLimit).toEqual({
                amount: dollars(1000),
                kind: DailyLossLimitKind.Flat,
            });
            expect(plan.fundedDailyLossLimit).toEqual(plan.evalDailyLossLimit);
        },
    );

    it('the DLL add-on doubles the Standard XFA payout request cap from $2,000 to $4,000', () => {
        expect(variant(TopStepVariant.NoFeeStandard).payoutRequestCap).toBe(
            2000,
        );
        expect(variant(TopStepVariant.NoFeeStandardDll).payoutRequestCap).toBe(
            4000,
        );
    });

    it('the DLL add-on doubles the Consistency XFA payout request cap from $3,000 to $6,000', () => {
        expect(
            variant(TopStepVariant.StandardConsistency).payoutRequestCap,
        ).toBe(3000);
        expect(
            variant(TopStepVariant.StandardConsistencyDll).payoutRequestCap,
        ).toBe(6000);
    });

    it('the Responsible Trading Discount ($10/month) applies only to the No-fee pricing path, not Standard', () => {
        expect(
            variant(TopStepVariant.NoFeeStandard).fees.monthlySubscription,
        ).toBe(95);
        expect(
            variant(TopStepVariant.NoFeeStandardDll).fees.monthlySubscription,
        ).toBe(85);
        expect(
            variant(TopStepVariant.StandardStandard).fees.monthlySubscription,
        ).toBe(49);
        expect(
            variant(TopStepVariant.StandardStandardDll).fees
                .monthlySubscription,
        ).toBe(49);
    });

    it('the DLL add-on never changes the activation fee, Maximum Loss Limit, profit target, or eligibility-day requirements', () => {
        const base = variant(TopStepVariant.NoFeeConsistency);
        const dll = variant(TopStepVariant.NoFeeConsistencyDll);
        expect(dll.fees.activation).toBe(base.fees.activation);
        expect(dll.fundedDrawdown.amount).toBe(base.fundedDrawdown.amount);
        expect(dll.profitTarget).toBe(base.profitTarget);
        expect(dll.minDaysAfterPassForPayout).toBe(
            base.minDaysAfterPassForPayout,
        );
    });

    it('end to end: the doubled cap actually lets a real funded payout withdraw more than the base cap would allow', () => {
        const base = variant(TopStepVariant.StandardStandard);
        const dll = variant(TopStepVariant.StandardStandardDll);
        const bigProfit = 20_000;

        for (const plan of [base, dll]) {
            const state = plan.initialState();
            state.threshold = plan.accountSize;
            state.thresholdLocked = true;
            const tracker = newFundedCycleTracker(state);
            state.balance = plan.accountSize + bigProfit;
            state.qualifyingDays = plan.minDaysAfterPassForPayout;

            tracker.recordSessionClose(state);
            const payout = tracker.tryPayout({
                minRetainedCushion: 0,
                payoutRequestSize: undefined,
                plan,
                state,
            });

            expect(payout).not.toBeNull();
            expect(payout?.debited).toBe(plan.payoutRequestCap);
        }

        expect(base.payoutRequestCap).not.toBeNull();
        expect(dll.payoutRequestCap).toBeGreaterThan(
            base.payoutRequestCap ?? 0,
        );
    });
});

describe('TopStep Pro Account availability (R1-34, live-confirmed 2026-09-23 on help.topstep.com: Risk-team call-up only)', () => {
    it('is call-up only and not purchasable', () => {
        const plan = variant(TopStepVariant.ProAccount);
        expect(plan.availability).toBe(PlanAvailability.CallUpOnly);
        expect(plan.isPurchasable).toBe(false);
    });
});

describe('TopStep sizes a request on the whole balance and asks only for new profit (article 8284233, read 2026-12-24)', () => {
    const XFA_PLANS = [
        TopStepVariant.NoFeeStandard,
        TopStepVariant.NoFeeStandardDll,
        TopStepVariant.StandardStandard,
        TopStepVariant.StandardStandardDll,
    ];

    it.each(XFA_PLANS)(
        "allows half of the balance when less than that is new profit, as in the firm's own payout sequence: %s",
        (v) => {
            expect(secondRequestAt(variant(v), 3800)).toMatchObject({
                debited: 1900,
                kind: PayoutEvaluationKind.Eligible,
            });
        },
    );

    it.each(XFA_PLANS)(
        'refuses a request without new profit since the last payout: %s',
        (v) => {
            expect(secondRequestAt(variant(v), 2900)).toMatchObject({
                gate: PayoutGate.BelowMinPayoutProfit,
                kind: PayoutEvaluationKind.Blocked,
            });
        },
    );

    it('withdraws the DP validation that ran on the old request size', () => {
        for (const v of [
            TopStepVariant.NoFeeStandard,
            TopStepVariant.StandardStandard,
        ]) {
            const planSerial = serializePlanId(variant(v).id);
            expect(dpValidationFor(planSerial).validated).toBe(false);
        }
    });
});
