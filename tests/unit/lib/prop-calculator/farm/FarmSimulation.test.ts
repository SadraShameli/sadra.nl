import { describe, expect, it } from 'vitest';

import {
    dollars,
    fraction,
    type Plan,
    type PlanInit,
} from '~/lib/prop-calculator';
import {
    type FarmPlan,
    FarmRiskKind,
    type FarmRules,
    FarmSegments,
    runFarm,
    runFarmTrial,
} from '~/lib/prop-calculator/farm';
import {
    type ReplayTrade,
    type TradeReplay,
} from '~/lib/prop-calculator/replay';

import { moneyPlan, replayOf, tradeOn } from '../replay/replayFixtures';

const FIRST_MONDAY = Date.parse('2024-01-01T00:00:00Z');
const MS_PER_DAY = 86_400_000;
const DAYS = 60;

const MONTHLY_FEES = {
    activation: dollars(0),
    monthlySubscription: dollars(100),
    oneTimeEval: dollars(0),
    reset: dollars(60),
};

function everyDay(resultOf: (session: number) => number): TradeReplay {
    return replayOf(
        Array.from({ length: DAYS }, (_, session): ReplayTrade => {
            const day = Math.floor(session / 5) * 7 + (session % 5);
            const date = new Date(FIRST_MONDAY + day * MS_PER_DAY);
            return tradeOn(
                date.toISOString().slice(0, 10),
                14,
                resultOf(session),
            );
        }),
    );
}

function farmPlan(
    replay: TradeReplay,
    planOverrides: Partial<PlanInit> = {},
    overrides: Partial<FarmPlan> = {},
): FarmPlan {
    const stage = {
        giveUpBelowRoom: 0,
        risk: { dollars: 250, kind: FarmRiskKind.Even },
    } as const;
    return {
        budgetShare: 1,
        evalsPerFreePlace: 1,
        evaluation: stage,
        funded: stage,
        payoutKey: 'plan',
        payoutLagDays: 0,
        plan: feePlan(planOverrides),
        replay,
        replayKey: 'one',
        ...overrides,
    };
}

function feePlan(overrides: Partial<PlanInit>): Plan {
    return moneyPlan({
        fees: MONTHLY_FEES,
        maxFundedAccounts: 1,
        ...overrides,
    });
}

function rulesOf(overrides: Partial<FarmRules> = {}): FarmRules {
    return {
        horizonDays: 42,
        monthlyBudget: null,
        refusals: { closesAccount: true, share: 0 },
        seed: 7,
        startLagDays: 0,
        ...overrides,
    };
}

function segmentsOf(horizonDays = 42): FarmSegments {
    return new FarmSegments({ horizonDays, maxEvalDays: 252, seed: 7 });
}

const losing = everyDay(() => -1);
const winning = everyDay(() => 1);

function trialOf(plans: readonly FarmPlan[], rules: FarmRules, trial = 0) {
    return runFarmTrial(plans, segmentsOf(rules.horizonDays), rules, trial);
}

function unspentShareOf(monthlyBudget: null | number): null | number {
    return runFarm(
        [farmPlan(everyDay(() => 0.01))],
        segmentsOf(),
        rulesOf({ monthlyBudget }),
        3,
    ).unspentShare;
}

describe('fees on their real days', () => {
    it('charges the month, each reset and the renewal in full on the day they fall due', () => {
        const { dailyNet, perPlan } = trialOf([farmPlan(losing)], rulesOf());
        const expected = Array.from({ length: 42 }, (_, day) => {
            if (day === 0 || day === 21) return -100;
            return day % 4 === 0 ? -60 : 0;
        });
        expect([...dailyNet].map((net) => net + 0)).toEqual(expected);
        expect(perPlan[0]).toMatchObject({
            bought: 1,
            retried: 10,
            spent: 800,
        });
    });

    it('buys a new account at the full price after giving one up', () => {
        const { dailyNet, perPlan } = trialOf(
            [
                farmPlan(
                    losing,
                    {},
                    {
                        evaluation: {
                            giveUpBelowRoom: 600,
                            risk: { dollars: 250, kind: FarmRiskKind.Even },
                        },
                    },
                ),
            ],
            rulesOf({ horizonDays: 21 }),
        );
        expect(perPlan[0]).toMatchObject({
            bought: 11,
            retried: 0,
            spent: 1100,
        });
        expect(
            [...dailyNet].every(
                (net, day) => net === (day % 2 === 0 ? -100 : 0),
            ),
        ).toBe(true);
    });

    it('counts only what is paid and received before the horizon', () => {
        const { dailyNet, perPlan } = trialOf(
            [farmPlan(winning)],
            rulesOf({ horizonDays: 42 }),
        );
        const total = dailyNet.reduce((sum, net) => sum + net, 0);
        expect(total).toBeCloseTo(
            (perPlan[0]?.paid ?? 0) - (perPlan[0]?.spent ?? 0),
            6,
        );
        expect(dailyNet).toHaveLength(42);
    });
});

describe('a monthly budget', () => {
    it('never spends more than the budget brought in, and pays every renewal', () => {
        const rules = rulesOf({ horizonDays: 84, monthlyBudget: 250 });
        const plan = farmPlan(losing, { maxFundedAccounts: 5 });
        const { dailyNet, perPlan } = trialOf([plan], rules);
        const renewals = [21, 42, 63].map((day) => dailyNet[day] ?? 0);
        let spent = 0;
        for (const [day, net] of dailyNet.entries()) {
            spent -= net;
            expect(spent).toBeLessThanOrEqual(
                250 * (Math.floor(day / 21) + 1) + 1e-6,
            );
        }
        expect(perPlan[0]?.bought).toBeGreaterThanOrEqual(2);
        expect(renewals.every((net) => net <= -100)).toBe(true);
    });

    it('buys nothing it cannot renew every month', () => {
        const { perPlan } = trialOf(
            [
                farmPlan(
                    everyDay(() => 0.01),
                    { maxFundedAccounts: 5 },
                ),
            ],
            rulesOf({ horizonDays: 63, monthlyBudget: 250 }),
        );
        expect(perPlan[0]).toMatchObject({ bought: 2, spent: 600 });
    });

    it('splits the money over the plans by their shares', () => {
        const plans = [3, 1].map((budgetShare) =>
            farmPlan(
                losing,
                {
                    fees: {
                        ...MONTHLY_FEES,
                        monthlySubscription: dollars(0),
                        oneTimeEval: dollars(50),
                        reset: dollars(50),
                    },
                    maxFundedAccounts: 50,
                },
                { budgetShare },
            ),
        );
        const { perPlan } = trialOf(
            plans,
            rulesOf({ horizonDays: 21, monthlyBudget: 2000 }),
        );
        expect(perPlan.map(({ spent }) => spent)).toEqual([1500, 500]);
    });
});

describe('places at a firm', () => {
    it('keeps a passed account waiting until a funded place is free', () => {
        const { perPlan } = trialOf(
            [farmPlan(winning, {}, { evalsPerFreePlace: 3 })],
            rulesOf({ horizonDays: 21 }),
        );
        expect(perPlan[0]).toMatchObject({ bought: 3, funded: 1, passed: 3 });
    });

    it('buys evaluations beside funded accounts, for the free places only', () => {
        const { perPlan } = trialOf(
            [farmPlan(winning, { maxFundedAccounts: 2 })],
            rulesOf({ horizonDays: 21 }),
        );
        expect(perPlan[0]).toMatchObject({ bought: 2, funded: 2 });
    });

    it('counts each plan by its own number of evaluations for a free place', () => {
        const { perPlan } = trialOf(
            [
                farmPlan(
                    winning,
                    { maxFundedAccounts: 2 },
                    { evalsPerFreePlace: 4 },
                ),
                farmPlan(winning, { maxFundedAccounts: 2 }),
            ],
            rulesOf({ horizonDays: 3 }),
        );
        expect(perPlan.map(({ bought }) => bought)).toEqual([4, 1]);
    });

    it('shares the places of one firm over its plans', () => {
        const { perPlan } = trialOf(
            [farmPlan(winning), farmPlan(winning)],
            rulesOf({ horizonDays: 21 }),
        );
        expect(perPlan.map(({ bought }) => bought)).toEqual([1, 0]);
    });

    it('starts a bought account later by the lag', () => {
        const segments = segmentsOf();
        const plans = [farmPlan(losing)];
        const { dailyNet } = runFarmTrial(
            plans,
            segments,
            rulesOf({ startLagDays: 2 }),
            0,
        );
        expect(dailyNet[4]).toBe(0);
        expect(dailyNet[6]).toBe(-60);
    });
});

describe('refused payouts', () => {
    const freePayouts = {
        minDaysAfterPassForPayout: 0,
        minQualifyingDayProfit: null,
    };

    it('pays nothing when every payout is refused, and loses the account with it', () => {
        const plans = [farmPlan(winning, freePayouts)];
        const paid = trialOf(plans, rulesOf());
        const refused = trialOf(
            plans,
            rulesOf({ refusals: { closesAccount: true, share: 1 } }),
        );
        expect(paid.perPlan[0]?.payouts).toBeGreaterThan(0);
        expect(refused.perPlan[0]?.paid).toBe(0);
        expect(refused.firstPayoutDay).toBeNull();
        expect(refused.perPlan[0]?.refused).toBe(refused.perPlan[0]?.funded);
        expect(refused.perPlan[0]?.funded).toBeGreaterThan(1);
    });

    it('books the money of a payout after the lag', () => {
        const plans = [farmPlan(winning, freePayouts)];
        const atOnce = trialOf(plans, rulesOf());
        const later = trialOf(
            [farmPlan(winning, freePayouts, { payoutLagDays: 2 })],
            rulesOf(),
        );
        expect(later.firstPayoutDay).toBe((atOnce.firstPayoutDay ?? 0) + 2);
        expect(later.dailyPaid.slice(2)).toEqual(atOnce.dailyPaid.slice(0, 40));
    });

    it('keeps the account when a refusal does not close it', () => {
        const plans = [farmPlan(winning, freePayouts)];
        const { perPlan } = trialOf(
            plans,
            rulesOf({ refusals: { closesAccount: false, share: 1 } }),
        );
        expect(perPlan[0]?.funded).toBe(1);
        expect(perPlan[0]?.refused).toBeGreaterThan(1);
    });

    it('refuses the asked share of payouts', () => {
        const plans = [farmPlan(winning, freePayouts)];
        const { perPlan } = runFarm(
            plans,
            segmentsOf(),
            rulesOf({ refusals: { closesAccount: false, share: 0.25 } }),
            400,
        );
        const { payouts = 0, refused = 0 } = perPlan[0] ?? {};
        expect(refused / (payouts + refused)).toBeGreaterThan(0.22);
        expect(refused / (payouts + refused)).toBeLessThan(0.28);
    });
});

describe('several plans on the same dates', () => {
    it('loses the accounts of both plans on one bad day', () => {
        const replay = everyDay((session) => (session % 10 === 9 ? -5 : 0.1));
        const plans = [
            farmPlan(replay, { maxFundedAccounts: 2 }, { replayKey: 'one' }),
            farmPlan(
                replay,
                { maxFundedAccounts: 2, profitTarget: dollars(3000) },
                { replayKey: 'two' },
            ),
        ];
        const lost = Array.from(
            { length: 20 },
            (_, trial) => trialOf(plans, rulesOf(), trial).mostLostInOneDay,
        );
        expect(lost).toEqual(lost.map(() => 2));
    });
});

describe('the summary of all trials', () => {
    it('is a losing one in every window when nothing ever passes', () => {
        const result = runFarm(
            [farmPlan(losing)],
            segmentsOf(252),
            rulesOf({ horizonDays: 252 }),
            5,
        );
        expect(result.losing).toMatchObject({
            halfYear: 1,
            month: 1,
            quarter: 1,
        });
        expect(result.losing.year.value).toBe(1);
        expect(result.firstPayoutDayP50).toBeNull();
        expect(result.noPayoutShare).toBe(1);
        expect(result.reserveP50).toBeCloseTo(result.spentPerMonth * 12, 6);
        expect(result.netPerMonth.value).toBeCloseTo(-result.spentPerMonth, 6);
    });

    it('reports the part of the budget that stays unspent', () => {
        expect(unspentShareOf(400)).toBeCloseTo(0.75, 12);
        expect(unspentShareOf(null)).toBeNull();
    });

    it('sizes to the room left when asked', () => {
        const even = trialOf([farmPlan(losing)], rulesOf({ horizonDays: 21 }));
        const room = trialOf(
            [
                farmPlan(
                    losing,
                    {},
                    {
                        evaluation: {
                            giveUpBelowRoom: 0,
                            risk: {
                                kind: FarmRiskKind.Room,
                                share: fraction(0.25),
                            },
                        },
                    },
                ),
            ],
            rulesOf({ horizonDays: 21 }),
        );
        expect(even.perPlan[0]?.retried).toBe(5);
        expect(room.perPlan[0]?.retried).toBe(0);
    });
});
