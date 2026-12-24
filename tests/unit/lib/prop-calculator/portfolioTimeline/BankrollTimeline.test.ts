import { describe, expect, it } from 'vitest';

import {
    activationFee,
    ActivationWindowKind,
    ApexVariant,
    DailyLossLimitKind,
    dollars,
    FirmId,
    fraction,
    FundedResetEligibility,
    initialEvalFee,
    InstrumentSymbol,
    KEPT_PASS,
    MffuVariant,
    type Plan,
    StaticDrawdown,
} from '~/lib/prop-calculator/core';
import { compoundedBankroll } from '~/lib/prop-calculator/economics';
import { findFirm } from '~/lib/prop-calculator/firms';
import {
    type BankrollPolicy,
    bankrollPolicyText,
    type BankrollTimelineInputs,
    purchaseOutlookText,
    simulateBankrollTimeline,
    WaitingLimitKind,
} from '~/lib/prop-calculator/portfolioTimeline';

import { inEnglish } from '../../../../stubs/engineText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';

const ATTEMPT_COST = 150;
const PAYOUT = 300;

function baseInputs(
    overrides: Partial<BankrollTimelineInputs> = {},
): BankrollTimelineInputs {
    return {
        bankroll: basePolicy(),
        dayBudget: 3,
        maxEvalDays: 60,
        payoutRequestSize: dollars(PAYOUT),
        plan: oneDayCyclePlan({}),
        riskPerTrade: 200,
        rrRatio: 2,
        seed: 1,
        tradesPerDay: 1,
        trials: 1,
        winrate: 1,
        ...overrides,
    };
}

function basePolicy(overrides: Partial<BankrollPolicy> = {}): BankrollPolicy {
    return {
        maxConcurrentAccounts: null,
        monthlyBudget: null,
        payoutLagDays: 0,
        reinvestFraction: fraction(1),
        roundBudget: null,
        startingBankroll: dollars(ATTEMPT_COST),
        ...overrides,
    };
}

function fundedResetToyPlan(): Plan {
    return oneDayCyclePlan({ winrate: 0 }).withOverrides({
        fundedDrawdown: new StaticDrawdown({ amount: dollars(500) }),
        fundedReset: {
            eligibility: FundedResetEligibility.NoPayoutEverRequested,
            fee: dollars(80),
            label: 'Toy Reset',
            maxPerAccount: 1,
            windowCalendarDays: 30,
        },
        takesFundedReset: true,
    });
}

function oneDayCyclePlan(options: {
    maxLifetimePayouts?: number;
    winrate?: number;
}): Plan {
    const base = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.RapidEod,
    });
    if (!base) throw new Error('MFF Rapid EOD 50K plan not found');
    return base.withOverrides({
        accountSize: dollars(10_000),
        consistency: null,
        contractLimits: undefined,
        drawdown: new StaticDrawdown({ amount: dollars(1000) }),
        evalDailyLossLimit: { kind: DailyLossLimitKind.None },
        fees: {
            activation: dollars(50),
            monthlySubscription: dollars(0),
            oneTimeEval: dollars(100),
            reset: dollars(40),
        },
        fundedConsistency: { kind: 'set', rule: null },
        fundedDailyLossLimit: { kind: DailyLossLimitKind.None },
        fundedDrawdown: new StaticDrawdown({ amount: dollars(1000) }),
        isInstantFunded: true,
        maxFundedAccounts: 1000,
        maxLifetimePayouts: options.maxLifetimePayouts ?? 1,
        minDaysAfterPassForPayout: 0,
        minPayoutProfit: dollars(1),
        minPayoutRequest: dollars(0),
        minTradingDays: 0,
        payoutBalanceShareCap: undefined,
        payoutRequestCap: undefined,
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(1) },
        ],
    });
}

function rapidEod50k(): Plan {
    const plan = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.RapidEod,
    });
    if (!plan) throw new Error('MFF Rapid EOD 50K plan not found');
    return plan;
}

function retryableEvalPlan(): Plan {
    const base = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.RapidEod,
    });
    if (!base) throw new Error('MFF Rapid EOD 50K plan not found');
    return base.withOverrides({
        accountSize: dollars(10_000),
        consistency: null,
        contractLimits: undefined,
        drawdown: new StaticDrawdown({ amount: dollars(1000) }),
        evalDailyLossLimit: { kind: DailyLossLimitKind.None },
        fees: {
            activation: dollars(0),
            monthlySubscription: dollars(0),
            oneTimeEval: dollars(100),
            reset: dollars(40),
        },
        fundedConsistency: { kind: 'set', rule: null },
        fundedDailyLossLimit: { kind: DailyLossLimitKind.None },
        fundedDrawdown: new StaticDrawdown({ amount: dollars(1000) }),
        isInstantFunded: false,
        maxFundedAccounts: 1000,
        maxLifetimePayouts: 1,
        minDaysAfterPassForPayout: 0,
        minPayoutProfit: dollars(1),
        minPayoutRequest: dollars(0),
        minTradingDays: 0,
        payoutBalanceShareCap: undefined,
        payoutRequestCap: undefined,
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(1) },
        ],
        profitTarget: dollars(1_000_000),
    });
}

describe('simulateBankrollTimeline (PT-55)', () => {
    it('with pass probability 1, a fixed payout and lag 0, the cash path equals compoundedBankroll at every cycle boundary', () => {
        const out = simulateBankrollTimeline(baseInputs());
        const expected = [0, 1, 2, 3].map(
            (day) => compoundedBankroll(dollars(ATTEMPT_COST), 2, 1, day).value,
        );
        expect(out.days).toEqual([0, 1, 2, 3]);
        expect(out.cashP50[1]).toBeCloseTo(expected[1] ?? NaN, 9);
        expect(out.cashP50[2]).toBeCloseTo(expected[2] ?? NaN, 9);
        expect(out.cashP50[3]).toBeCloseTo(expected[3] ?? NaN, 9);
    });

    it('a lag of 10 days credits the first payout 10 days later than a lag of 0', () => {
        const zeroLag = simulateBankrollTimeline(baseInputs({ dayBudget: 12 }));
        const laggedInputs = baseInputs({
            bankroll: basePolicy({ payoutLagDays: 10 }),
            dayBudget: 12,
        });
        const lagged = simulateBankrollTimeline(laggedInputs);
        expect(zeroLag.cashP50[1]).toBeCloseTo(300, 9);
        expect(lagged.cashP50[1]).toBeCloseTo(0, 9);
        expect(lagged.cashP50[11]).toBeCloseTo(300, 9);
    });

    it('reinvest fraction 0 limits purchases to the starting bankroll: exactly one card is ever bought', () => {
        const bankroll = basePolicy({ reinvestFraction: fraction(0) });
        const out = simulateBankrollTimeline(
            baseInputs({ bankroll, dayBudget: 20 }),
        );
        expect(out.cardsBoughtP50).toBe(1);
        expect(out.withdrawnP50.at(-1)).toBeCloseTo(PAYOUT, 9);
        expect(out.cashP50.at(-1)).toBeCloseTo(0, 9);
    });

    it('reports the median final net as payouts minus spend, so a withdrawn payout counts though the cash path only falls (PT-50 escalation on PT-62)', () => {
        const bankroll = basePolicy({ reinvestFraction: fraction(0) });
        const out = simulateBankrollTimeline(
            baseInputs({ bankroll, dayBudget: 20 }),
        );
        const finalNet =
            (out.payoutP50.at(-1) ?? 0) - (out.cumulativeSpendP50.at(-1) ?? 0);

        expect(finalNet).toBeGreaterThan(0);
        expect(out.finalNetP50).toBeCloseTo(finalNet, 9);
        expect(out.cashP50.at(-1) ?? 0).toBeLessThan(out.cashP50[0] ?? 0);
    });

    it('capacity 1 never runs more than one open card, so payouts grow linearly (one 300 payout per day) instead of compounding', () => {
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll: basePolicy({ maxConcurrentAccounts: 1 }),
                dayBudget: 5,
            }),
        );
        expect(out.payoutP50).toEqual([0, 300, 600, 900, 1200, 1500]);
    });

    it('the monthly budget resets each calendar month: only one card is bought until day 21, a second follows only after the new month starts', () => {
        const startingBankroll = dollars(100_000);
        const bankroll = basePolicy({
            monthlyBudget: dollars(ATTEMPT_COST),
            startingBankroll,
        });
        const out = simulateBankrollTimeline(
            baseInputs({ bankroll, dayBudget: 22 }),
        );
        expect(out.cumulativeSpendP50[20]).toBeCloseTo(ATTEMPT_COST, 9);
        expect(out.cumulativeSpendP50[22]).toBeCloseTo(2 * ATTEMPT_COST, 9);
    });

    it('a round budget of exactly one attempt cost is never exceeded: only one card is bought for the whole horizon', () => {
        const startingBankroll = dollars(100_000);
        const bankroll = basePolicy({
            roundBudget: dollars(ATTEMPT_COST),
            startingBankroll,
        });
        const out = simulateBankrollTimeline(
            baseInputs({ bankroll, dayBudget: 60 }),
        );
        expect(out.cardsBoughtP50).toBe(1);
        expect(out.cumulativeSpendP50.at(-1)).toBeCloseTo(ATTEMPT_COST, 9);
    });

    it('a zero-edge toy (winrate 0, no payout ever) ends in path ruin', () => {
        const out = simulateBankrollTimeline(
            baseInputs({
                dayBudget: 10,
                plan: oneDayCyclePlan({ winrate: 0 }),
                winrate: 0,
            }),
        );
        expect(out.pathRuin).toBe(1);
        expect(out.payoutP50.at(-1)).toBe(0);
    });

    it('is deterministic: the same seed gives the same output', () => {
        const inputs = baseInputs({ dayBudget: 10, trials: 5 });
        expect(simulateBankrollTimeline(inputs)).toEqual(
            simulateBankrollTimeline(inputs),
        );
    });

    it('pFinalNetNegative is true when a card is bought and never pays out, even with plenty of bankroll left unspent', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 1,
            roundBudget: dollars(ATTEMPT_COST),
            startingBankroll: dollars(5000),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 3,
                plan: oneDayCyclePlan({ winrate: 0 }),
                winrate: 0,
            }),
        );
        expect(out.cashP50.at(-1)).toBeGreaterThan(4000);
        expect(out.pFinalNetNegative).toBe(1);
    });

    it('a card bought on the very last day of the horizon is never counted, since it can never be charged or paid within the horizon', () => {
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll: basePolicy({ maxConcurrentAccounts: 1 }),
                dayBudget: 3,
            }),
        );
        expect(out.cardsBoughtP50).toBe(3);
    });

    it('a multi-day eval with a bankroll of exactly one attempt cost does not falsely register path ruin once every trial eventually pays out', () => {
        const plan = rapidEod50k();
        const attemptCost =
            initialEvalFee(plan.fees, undefined) +
            activationFee(plan.fees, undefined);
        const out = simulateBankrollTimeline({
            bankroll: basePolicy({ startingBankroll: dollars(attemptCost) }),
            dayBudget: 60,
            maxEvalDays: 30,
            payoutRequestSize: dollars(5000),
            plan,
            riskPerTrade: 300,
            rrRatio: 2,
            seed: 1,
            tradesPerDay: 3,
            trials: 5,
            winrate: 1,
        });
        expect(out.pathRuin).toBe(0);
        expect(out.payoutP50.at(-1)).toBeGreaterThan(0);
    });

    it('honours fundedRiskPerTrade instead of mirroring the eval risk in the funded phase', () => {
        const plan = rapidEod50k();
        const sharedInputs = {
            dayBudget: 40,
            maxEvalDays: 30,
            payoutRequestSize: dollars(5000),
            plan,
            riskPerTrade: 300,
            rrRatio: 2,
            seed: 1,
            tradesPerDay: 3,
            trials: 10,
            winrate: 1,
        };
        const baseline = simulateBankrollTimeline({
            bankroll: basePolicy({ startingBankroll: dollars(100_000) }),
            ...sharedInputs,
        });
        const sameAsEval = simulateBankrollTimeline({
            bankroll: basePolicy({ startingBankroll: dollars(100_000) }),
            fundedRiskPerTrade: 300,
            fundedRrRatio: 2,
            fundedTradesPerDay: 3,
            ...sharedInputs,
        });
        const overridden = simulateBankrollTimeline({
            bankroll: basePolicy({ startingBankroll: dollars(100_000) }),
            fundedRiskPerTrade: 3000,
            ...sharedInputs,
        });

        expect(sameAsEval).toStrictEqual(baseline);
        expect(overridden.payoutP50).not.toEqual(baseline.payoutP50);
    });

    it('an unaffordable retry ends the card after its fully paid eval fee', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 1,
            roundBudget: dollars(100),
            startingBankroll: dollars(100_000),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 20,
                maxEvalDays: 60,
                plan: retryableEvalPlan(),
                riskPerTrade: 600,
                rrRatio: 2,
                tradesPerDay: 1,
                winrate: 0,
            }),
        );

        expect(out.cumulativeSpendP50.at(-1)).toBeCloseTo(100, 6);
    });

    it('a round budget of exactly one attempt cost is never exceeded even when a card retries multiple times', () => {
        const plan = rapidEod50k();
        const attemptCost =
            initialEvalFee(plan.fees, undefined) +
            activationFee(plan.fees, undefined);
        const out = simulateBankrollTimeline({
            bankroll: basePolicy({
                roundBudget: dollars(attemptCost),
                startingBankroll: dollars(100_000),
            }),
            dayBudget: 60,
            maxEvalDays: 30,
            payoutRequestSize: dollars(5000),
            plan,
            riskPerTrade: 300,
            rrRatio: 2,
            seed: 1,
            tradesPerDay: 3,
            trials: 10,
            winrate: 0.3,
        });
        expect(out.cumulativeSpendP50.at(-1)).toBeLessThanOrEqual(
            attemptCost + 1e-6,
        );
    });

    it('with capacity 2, a card retry only counts the round budget already reserved for a sibling card bought the same day, not just its own committed retries', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 2,
            roundBudget: dollars(210),
            startingBankroll: dollars(100_000),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 30,
                maxEvalDays: 60,
                plan: retryableEvalPlan(),
                riskPerTrade: 600,
                rrRatio: 2,
                tradesPerDay: 1,
                winrate: 0,
            }),
        );
        expect(out.cardsBoughtP50).toBe(2);
        expect(out.cumulativeSpendP50.at(-1)).toBeCloseTo(200, 6);
    });

    it('a funded reset the bankroll cannot afford ends the card instead of being charged into negative cash (PT-55c)', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 1,
            startingBankroll: dollars(220),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 15,
                plan: fundedResetToyPlan(),
                riskPerTrade: 200,
                rrRatio: 2,
                tradesPerDay: 1,
                winrate: 0,
            }),
        );

        for (const cash of out.cashP50) {
            expect(cash).toBeGreaterThanOrEqual(0);
        }
        expect(out.cashP50.at(-1)).toBeCloseTo(70, 6);
        expect(out.cumulativeSpendP50.at(-1)).toBeCloseTo(150, 6);
    });

    it('the same toy spends attemptCost plus the reset fee once the bankroll can afford it', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 1,
            startingBankroll: dollars(100_000),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 15,
                plan: fundedResetToyPlan(),
                riskPerTrade: 200,
                rrRatio: 2,
                tradesPerDay: 1,
                winrate: 0,
            }),
        );
        expect(out.cumulativeSpendP50.at(-1)).toBeGreaterThan(230);
    });
});

describe('simulateBankrollTimeline: funded risk sizing', () => {
    it('refuses a funded risk override below one contract even when the eval risk places', () => {
        expect(
            inEnglish(() =>
                simulateBankrollTimeline(
                    baseInputs({
                        fundedRiskPerTrade: 1,
                        instrument: InstrumentSymbol.NQ,
                        riskPerTrade: 100,
                        stopPoints: 5,
                    }),
                ),
            ),
        ).toThrow(/fundedRiskPerTrade \$1 is below one NQ contract/);
    });
});

interface ToyEvalOptions {
    activation?: number;
    maxFundedAccounts?: number;
    maxLifetimePayouts?: number;
    monthlySubscription?: number;
    oneTimeEval?: number;
    profitTarget?: number;
}

function heldAtLeast(days: number) {
    return monthTooSmallForActivation(
        toyEvalPlan({ activation: 50 }).withOverrides({
            activationWindow: { days, kind: ActivationWindowKind.AtLeast },
        }),
    );
}

function monthTooSmallForActivation(plan: Plan) {
    const bankroll = basePolicy({
        maxConcurrentAccounts: 1,
        monthlyBudget: dollars(120),
        startingBankroll: dollars(10_000),
    });
    return simulateBankrollTimeline(
        baseInputs({ bankroll, dayBudget: 24, plan }),
    );
}

function spendByDay(
    overrides: Partial<BankrollTimelineInputs>,
): readonly number[] {
    return simulateBankrollTimeline(baseInputs(overrides)).cumulativeSpendP50;
}

function timelineAtHazard(hazard: number) {
    return simulateBankrollTimeline({
        ...baseInputs({
            bankroll: basePolicy({ maxConcurrentAccounts: 1 }),
            dayBudget: 10,
            plan: toyEvalPlan({ maxLifetimePayouts: 5 }),
        }),
        liveTransferHazard: fraction(hazard),
    });
}

function toyEvalPlan(options: ToyEvalOptions = {}): Plan {
    return retryableEvalPlan().withOverrides({
        fees: {
            activation: dollars(options.activation ?? 0),
            monthlySubscription: dollars(options.monthlySubscription ?? 0),
            oneTimeEval: dollars(options.oneTimeEval ?? 100),
            reset: dollars(40),
        },
        maxFundedAccounts: options.maxFundedAccounts ?? 1000,
        maxLifetimePayouts: options.maxLifetimePayouts ?? 1,
        profitTarget: dollars(options.profitTarget ?? 800),
    });
}

describe('simulateBankrollTimeline charges each fee on the day it falls due (N-95, PT-55, PT-55b)', () => {
    it('charges the whole eval fee at the purchase, so the first day after it already shows the full price', () => {
        const spend = spendByDay({
            bankroll: basePolicy({
                maxConcurrentAccounts: 1,
                startingBankroll: dollars(100),
            }),
            plan: toyEvalPlan({ profitTarget: 4000 }),
        });

        expect(spend).toEqual([0, 100, 100, 100]);
    });

    it('never ends a paid evaluation because the monthly budget has no room for the rest of its fee', () => {
        const bankroll = basePolicy({
            monthlyBudget: dollars(160),
            startingBankroll: dollars(10_000),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 4,
                plan: toyEvalPlan(),
            }),
        );

        expect(out.cardsBoughtP50).toBe(1);
        expect(out.payoutP50.at(-1)).toBe(PAYOUT);
    });

    it('buys only with the eval fee and its activation in cash, and charges the activation on the day it passes', () => {
        const spend = spendByDay({
            bankroll: basePolicy({
                maxConcurrentAccounts: 1,
                startingBankroll: dollars(149),
            }),
            dayBudget: 6,
            plan: toyEvalPlan({ activation: 50 }),
        });
        const funded = spendByDay({
            bankroll: basePolicy({
                maxConcurrentAccounts: 1,
                startingBankroll: dollars(150),
            }),
            dayBudget: 3,
            plan: toyEvalPlan({ activation: 50 }),
        });

        expect(spend.at(-1)).toBe(0);
        expect(funded).toEqual([0, 100, 100, 150]);
    });

    it('pays an activation the month cannot carry on the first day of the next month when the firm sets no idle limit', () => {
        const out = monthTooSmallForActivation(
            toyEvalPlan({ activation: 50 }).withOverrides({
                maxConsecutiveIdleDays: undefined,
            }),
        );

        expect(out.cumulativeSpendP50[21]).toBe(100);
        expect(out.payoutP50[21]).toBe(0);
        expect(out.cumulativeSpendP50[22]).toBe(150);
        expect(out.payoutP50[22]).toBe(PAYOUT);
        expect(out.buyingPolicy.waitingLimit).toBeNull();
    });

    it('loses a passed account, fee included, once it waited the 5 sessions of a 7-day idle limit', () => {
        const out = monthTooSmallForActivation(toyEvalPlan({ activation: 50 }));

        expect(out.buyingPolicy.waitingLimit).toEqual({
            kind: WaitingLimitKind.Idle,
            sessions: 5,
        });
        expect(out.cardsBoughtP50).toBe(2);
        expect(out.cumulativeSpendP50[22]).toBe(200);
        expect(out.payoutP50.at(-1)).toBe(0);
    });

    it('loses a passed account when the activation window ends before the idle limit, and names the window', () => {
        const out = monthTooSmallForActivation(
            toyEvalPlan({ activation: 50 }).withOverrides({
                activationWindow: {
                    days: 7,
                    kind: ActivationWindowKind.Closes,
                },
                maxConsecutiveIdleDays: 30,
            }),
        );

        expect(out.buyingPolicy.waitingLimit).toEqual({
            kind: WaitingLimitKind.Activation,
            sessions: 5,
        });
        expect(bankrollPolicyText(ENGINE_TEXT, out.buyingPolicy)).toContain(
            'not activated within 5 sessions of the pass, the activation window of the firm, is lost with its fee',
        );
        expect(out.cumulativeSpendP50[22]).toBe(200);
        expect(out.payoutP50.at(-1)).toBe(0);
    });

    it('keeps a passed account past the idle limit where the firm lets a pass be kept', () => {
        const out = monthTooSmallForActivation(
            toyEvalPlan({ activation: 50 }).withOverrides({
                activationWindow: KEPT_PASS,
            }),
        );

        expect(out.buyingPolicy.waitingLimit).toEqual({
            kind: WaitingLimitKind.Kept,
        });
        expect(out.payoutP50[21]).toBe(0);
        expect(out.cumulativeSpendP50[22]).toBe(150);
        expect(out.payoutP50[22]).toBe(PAYOUT);
        expect(bankrollPolicyText(ENGINE_TEXT, out.buyingPolicy)).toContain(
            'The firm lets you keep a passed account, so it waits without a limit for a place or its activation money.',
        );
        expect(purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy)).toBeNull();
    });

    it('holds a pass for the days of the example of the firm, whatever the idle limit, and says so', () => {
        const short = heldAtLeast(19);

        expect(short.buyingPolicy.waitingLimit).toEqual({
            days: 19,
            kind: WaitingLimitKind.AtLeast,
            sessions: 14,
        });
        expect(bankrollPolicyText(ENGINE_TEXT, short.buyingPolicy)).toContain(
            "A passed account can wait at least 19 days, from the firm's example. The firm names no limit, so it counts as lost with its fee after those 14 sessions.",
        );
        expect(short.payoutP50.at(-1)).toBe(0);
        expect(heldAtLeast(40).payoutP50[22]).toBe(PAYOUT);
    });

    it('says when a month cannot carry the evaluation and the activation inside a window shorter than a month', () => {
        const out = monthTooSmallForActivation(
            toyEvalPlan({ activation: 50 }).withOverrides({
                activationWindow: {
                    days: 7,
                    kind: ActivationWindowKind.Closes,
                },
                maxConsecutiveIdleDays: 30,
            }),
        );

        expect(purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy)).toBe(
            '$120 a month does not cover the $150 for the evaluation and activation within 7 days, so a pass is lost unless its window reaches into the next month.',
        );
    });

    it.each([
        [
            650,
            '$650 a month does not cover the $680 for the evaluation and activation within 7 days',
        ],
        [680, null],
        [700, null],
    ])('judges an Apex budget of $%s a month', (monthly, text) => {
        const apex = findFirm(FirmId.Apex)?.findPlan({
            accountSize: 50_000,
            firm: FirmId.Apex,
            variant: ApexVariant.Eod,
        });
        if (!apex) throw new Error('Apex EOD plan not found');
        const bankroll = basePolicy({
            monthlyBudget: dollars(monthly),
            startingBankroll: dollars(2000),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 21,
                plan: apex,
                trials: 2,
            }),
        );

        const shortfall = purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy);
        if (text === null) expect(shortfall).toBeNull();
        else expect(shortfall).toContain(text);
    });

    it.each([
        ['the window is a month or longer', 50, 31],
        ['the activation is free', 0, 7],
    ])('has no monthly shortfall when %s', (_, activation, days) => {
        const out = monthTooSmallForActivation(
            toyEvalPlan({ activation }).withOverrides({
                activationWindow: { days, kind: ActivationWindowKind.Closes },
                maxConsecutiveIdleDays: undefined,
            }),
        );

        expect(purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy)).toBeNull();
    });

    it('keeps the idle limit when that ends first', () => {
        const out = monthTooSmallForActivation(
            toyEvalPlan({ activation: 50 }).withOverrides({
                activationWindow: {
                    days: 30,
                    kind: ActivationWindowKind.Closes,
                },
            }),
        );

        expect(out.buyingPolicy.waitingLimit).toEqual({
            kind: WaitingLimitKind.Idle,
            sessions: 5,
        });
        expect(bankrollPolicyText(ENGINE_TEXT, out.buyingPolicy)).toContain(
            'waits 5 sessions, the idle limit of the firm,',
        );
    });

    it('counts a bankroll without the cash for one evaluation and its activation as ruined', () => {
        const bankroll = basePolicy({ startingBankroll: dollars(149) });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 10,
                plan: toyEvalPlan({ activation: 50 }),
            }),
        );

        expect(out.pathRuin).toBe(1);
    });

    it('charges the first subscription month at the purchase and the next one 21 days later', () => {
        const spend = spendByDay({
            bankroll: basePolicy({
                maxConcurrentAccounts: 1,
                startingBankroll: dollars(1000),
            }),
            dayBudget: 23,
            plan: toyEvalPlan({
                monthlySubscription: 49,
                oneTimeEval: 0,
                profitTarget: 1_000_000,
            }),
            riskPerTrade: 10,
        });

        expect(spend[1]).toBe(49);
        expect(spend[20]).toBe(49);
        expect(spend[21]).toBe(98);
        expect(spend[23]).toBe(98);
    });

    it('lets an explicit capacity past the funded cap and starts a passed one when a funded place frees up', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 3,
            reinvestFraction: fraction(0),
            startingBankroll: dollars(300),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 6,
                plan: toyEvalPlan({ maxFundedAccounts: 1 }),
            }),
        );

        expect(out.cardsBoughtP50).toBe(3);
        expect(out.payoutP50).toEqual([0, 0, 0, 300, 600, 900, 900]);
    });

    it('holds no more evaluations and funded accounts than the plan funds when no capacity is given', () => {
        const bankroll = basePolicy({ startingBankroll: dollars(10_000) });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 1,
                plan: toyEvalPlan({ maxFundedAccounts: 3 }),
            }),
        );

        expect(out.cardsBoughtP50).toBe(3);
        expect(out.buyingPolicy).toMatchObject({
            accountLimit: 3,
            isDefaultLimit: true,
        });
    });

    it('keeps the activation of every open evaluation in cash before it buys another', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 10,
            startingBankroll: dollars(449),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 1,
                plan: toyEvalPlan({ activation: 50 }),
            }),
        );

        expect(out.cardsBoughtP50).toBe(2);
        expect(out.cumulativeSpendP50.at(-1)).toBe(200);
    });

    it('does not call a bankroll ruined while its funded account is alive on the last day', () => {
        const plan = toyEvalPlan().withOverrides({
            minPayoutProfit: dollars(5000),
        });
        const bankroll = basePolicy({
            maxConcurrentAccounts: 1,
            startingBankroll: dollars(100),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 4,
                payoutRequestSize: dollars(900),
                plan,
            }),
        );

        expect(out.payoutP50.at(-1)).toBe(0);
        expect(out.pathRuin).toBe(0);
    });

    it('does not call a bankroll ruined when it could pay the retry due on the last day', () => {
        const bankroll = basePolicy({
            maxConcurrentAccounts: 1,
            startingBankroll: dollars(150),
        });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 5,
                plan: toyEvalPlan({ profitTarget: 1_000_000 }),
                winrate: 0,
            }),
        );

        expect(out.cumulativeSpendP50.at(-1)).toBe(100);
        expect(out.pathRuin).toBe(0);
    });

    it('ends an account on a drawn live transfer and names the hazard in the policy', () => {
        const none = timelineAtHazard(0);
        const always = timelineAtHazard(1);

        expect(none.buyingPolicy.liveTransferHazard).toBeNull();
        expect(always.buyingPolicy.liveTransferHazard).toBe(1);
        expect(always.cardsBoughtP50).toBeGreaterThan(none.cardsBoughtP50);
        expect(always.payoutP50.at(-1) ?? 0).toBeLessThan(
            none.payoutP50.at(-1) ?? 0,
        );
    });

    it('tests a retry against the cash of the day the attempt fails, not of the purchase day', () => {
        const drawdown = new StaticDrawdown({ amount: dollars(2200) });
        const spend = spendByDay({
            bankroll: basePolicy({
                maxConcurrentAccounts: 1,
                monthlyBudget: dollars(100),
                startingBankroll: dollars(10_000),
            }),
            dayBudget: 24,
            plan: toyEvalPlan({ profitTarget: 1_000_000 }).withOverrides({
                drawdown,
            }),
            riskPerTrade: 100,
            winrate: 0,
        });

        expect(spend[21]).toBe(100);
        expect(spend[22]).toBe(140);
    });

    it('buys no more free evaluations than the plan has funded places', () => {
        const bankroll = basePolicy({ startingBankroll: dollars(100) });
        const out = simulateBankrollTimeline(
            baseInputs({
                bankroll,
                dayBudget: 1,
                plan: toyEvalPlan({ maxFundedAccounts: 3, oneTimeEval: 0 }),
            }),
        );

        expect(out.cardsBoughtP50).toBe(3);
    });
});
