import { describe, expect, it } from 'vitest';

import {
    dayNumberOf,
    E8MarketsVariant,
    FirmId,
    FtmoVariant,
    type Plan,
    type PlanId,
    serializePlanId,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    EvalEnd,
    type FarmPlan,
    FarmRiskKind,
    FarmSegments,
    FundedEnd,
    runFarmTrial,
} from '~/lib/prop-calculator/farm';
import { CFD_FIRMS } from '~/lib/prop-calculator/firms';
import {
    type ReplayTrade,
    type TradeReplay,
} from '~/lib/prop-calculator/replay';

import { replayOf, trade, tradeOn } from '../replay/replayFixtures';

const DAYS = 60;
const FIRST_MONDAY = Date.parse('2024-01-01T00:00:00Z');
const MS_PER_DAY = 86_400_000;

const ONE_STEP = planOf({
    accountSize: 50_000,
    firm: FirmId.Ftmo,
    variant: FtmoVariant.OneStep,
});
const TWO_STEP = planOf({
    accountSize: 50_000,
    firm: FirmId.Ftmo,
    variant: FtmoVariant.TwoStep,
});
const CLASSIC = planOf({
    accountSize: 50_000,
    firm: FirmId.E8Markets,
    variant: E8MarketsVariant.ClassicDll,
});

function dateOf(session: number): string {
    const day = Math.floor(session / 5) * 7 + (session % 5);
    return new Date(FIRST_MONDAY + day * MS_PER_DAY).toISOString().slice(0, 10);
}

function everyDay(resultOf: (session: number) => number): TradeReplay {
    return replayOf(
        Array.from({ length: DAYS }, (_, session) =>
            tradeOn(dateOf(session), 14, resultOf(session)),
        ),
        { blockDays: DAYS },
    );
}

function follow(
    plan: Plan,
    phase: TradingPhase,
    replay: TradeReplay,
    dollars: number,
    trial = 0,
) {
    return new FarmSegments({
        horizonDays: DAYS,
        maxEvalDays: DAYS,
        seed: 1,
    }).follow(phase, {
        plan,
        replay,
        replayKey: 'one',
        stage: {
            giveUpBelowRoom: 0,
            risk: { dollars, kind: FarmRiskKind.Even },
        },
        startDay: 0,
        stream: 0,
        trial,
    });
}

function heldOverNight(worstOpenR: number): TradeReplay {
    return replayOf(
        Array.from({ length: DAYS }, (_, session): ReplayTrade =>
            trade(
                `${dateOf(session)}T20:00:00Z`,
                `${dateOf(session + 1)}T10:00:00Z`,
                0,
                { worstOpenR },
            ),
        ),
        { blockDays: DAYS },
    );
}

function planOf(id: PlanId): Plan {
    const plan = CFD_FIRMS.find((firm) => firm.id === id.firm)?.findPlan(id);
    if (plan === undefined) throw new Error(`no ${serializePlanId(id)}`);
    return plan;
}

describe('an evaluation of two phases', () => {
    it('can be written as JSON after its phases were read, the same as before', () => {
        const before = JSON.stringify(TWO_STEP);
        expect(TWO_STEP.evalPhases).toHaveLength(2);
        expect(JSON.stringify(TWO_STEP)).toBe(before);
    });

    it('starts the second phase on a fresh balance with its own target and days', () => {
        const { diary, end } = follow(
            TWO_STEP,
            TradingPhase.Eval,
            everyDay(() => 1),
            1250,
        );
        expect(diary.days.map(({ balance }) => balance)).toEqual([
            51_250, 52_500, 53_750, 55_000, 51_250, 52_500, 53_750, 55_000,
        ]);
        expect(end).toBe(EvalEnd.Passed);
    });

    it('waits for four trading days in each phase', () => {
        const { diary, end } = follow(
            TWO_STEP,
            TradingPhase.Eval,
            everyDay(() => 1),
            5000,
        );
        expect(diary.days).toHaveLength(8);
        expect(end).toBe(EvalEnd.Passed);
    });

    it('is lost in the second phase too', () => {
        const replay = everyDay((session) => (session % 12 < 4 ? 1 : -1));
        const trial = Array.from({ length: 500 }, (_, index) => index).find(
            (index) =>
                (follow(TWO_STEP, TradingPhase.Eval, replay, 100, index).diary
                    .days[0]?.sourceDay ?? 1) %
                    12 ===
                0,
        );
        const { diary, end } = follow(
            TWO_STEP,
            TradingPhase.Eval,
            replay,
            2000,
            trial,
        );
        expect(diary.days.map(({ balance }) => balance)).toEqual([
            52_000, 54_000, 56_000, 58_000, 48_000, 46_000, 45_000,
        ]);
        expect(end).toBe(EvalEnd.Lost);
    });
});

describe('payouts of FTMO', () => {
    it('gives the fee back with the first payout and not with the second', () => {
        const { diary } = follow(
            TWO_STEP,
            TradingPhase.Funded,
            everyDay(() => 1),
            100,
        );
        const fee = 368.39;
        const [first, second] = diary.payouts;
        expect(first?.debited).toBe(1100);
        expect(first?.received).toBeCloseTo(1100 * 0.8 + fee, 6);
        expect(second?.received).toBeCloseTo((second?.debited ?? 0) * 0.8, 6);
    });

    it('takes the fees in dollars at the ECB rate of 2026-12-23', () => {
        const [ftmo] = CFD_FIRMS;
        expect(ftmo?.plans.map(({ fees }) => fees.oneTimeEval)).toEqual([
            340.63, 532.83, 368.39, 576.61,
        ]);
    });

    it('pays 14 calendar days after the first trade, and counts again from the first trade after a payout', () => {
        const everyDayPaid = follow(
            TWO_STEP,
            TradingPhase.Funded,
            everyDay(() => 1),
            100,
        );
        expect(everyDayPaid.diary.payouts.map(({ day }) => day)).toEqual([
            11, 22, 33, 44, 55,
        ]);
    });

    it('does not count the idle days between a payout and the next trade', () => {
        const replay = replayOf(
            Array.from({ length: DAYS }, (_, session) => session)
                .filter((session) => session % 15 === 0)
                .map((session) => tradeOn(dateOf(session), 14, 1)),
            {
                blockDays: DAYS,
                range: {
                    firstDay: dayNumberOf(dateOf(0)),
                    lastDay: dayNumberOf(dateOf(DAYS - 1)),
                },
            },
        );
        const { diary } = follow(TWO_STEP, TradingPhase.Funded, replay, 100);
        const tradedOn = diary.days
            .map(({ signals }, index) => (signals.length > 0 ? index + 1 : 0))
            .filter((day) => day > 0);
        expect(diary.payouts.map(({ day }) => day)).toEqual(
            tradedOn.map((day) => day + 10).filter((day) => day <= DAYS),
        );
        expect(diary.payouts.length).toBeGreaterThan(2);
    });

    it('starts the trailing limit of the 1-Step anew after a payout', () => {
        const { diary } = follow(
            ONE_STEP,
            TradingPhase.Funded,
            everyDay(() => 1),
            100,
        );
        const [payout] = diary.payouts;
        expect(diary.days[10]?.floor).toBe(46_100);
        expect(payout).toMatchObject({
            balance: 50_000,
            debited: 1100,
            floor: 45_000,
        });
        expect(payout?.received).toBeCloseTo(990, 6);
        expect(diary.days[11]?.floor).toBe(45_100);
    });

    it('holds a payout of the 1-Step back while one day made more than half of the profit', () => {
        const { diary } = follow(
            ONE_STEP,
            TradingPhase.Funded,
            everyDay((session) => (session % 12 === 0 ? 12 : 0.5)),
            100,
            1,
        );
        const [payout] = diary.payouts;
        const before = diary.days
            .slice(0, payout?.day)
            .map(({ closed }) => closed.reduce((sum, pnl) => sum + pnl, 0));
        const total = before.reduce((sum, pnl) => sum + pnl, 0);
        expect(Math.max(...before.slice(0, 11))).toBe(1200);
        expect(Math.max(...before)).toBeLessThanOrEqual(total / 2);
        expect(payout?.day).toBeGreaterThan(11);
    });
});

describe('a daily limit that ends the account', () => {
    it('counts the open loss of a trade held over the change of the day', () => {
        const lost = follow(
            CLASSIC,
            TradingPhase.Funded,
            heldOverNight(-1),
            1000,
        );
        expect(lost.end).toBe(FundedEnd.Lost);
        expect(lost.diary.days.at(-1)?.balance).toBe(49_000);
        const kept = follow(
            CLASSIC,
            TradingPhase.Funded,
            heldOverNight(-0.9),
            1000,
        );
        expect(kept.end).not.toBe(FundedEnd.Lost);
    });

    it('does not end an account without the limit', () => {
        const plan = planOf({
            accountSize: 50_000,
            firm: FirmId.E8Markets,
            variant: E8MarketsVariant.Classic,
        });
        const { end } = follow(
            plan,
            TradingPhase.Funded,
            heldOverNight(-1),
            1000,
        );
        expect(end).not.toBe(FundedEnd.Lost);
    });
});

describe('the capital one trader may hold at FTMO', () => {
    it('counts evaluations and funded accounts of both sizes against one limit', () => {
        const large = planOf({
            accountSize: 100_000,
            firm: FirmId.Ftmo,
            variant: FtmoVariant.TwoStep,
        });
        const stage = {
            giveUpBelowRoom: 0,
            risk: { dollars: 100, kind: FarmRiskKind.Even },
        } as const;
        const plans = [TWO_STEP, large].map((plan): FarmPlan => ({
            budgetShare: 1,
            evalsPerFreePlace: 5,
            evaluation: stage,
            funded: stage,
            payoutKey: 'plan',
            payoutLagDays: 0,
            plan,
            replay: everyDay(() => 0),
            replayKey: 'one',
        }));
        const { perPlan } = runFarmTrial(
            plans,
            new FarmSegments({ horizonDays: 5, maxEvalDays: 5, seed: 1 }),
            {
                horizonDays: 5,
                monthlyBudget: null,
                refusals: { closesAccount: true, share: 0 },
                seed: 1,
                startLagDays: 0,
            },
            0,
        );
        const [small = 0, big = 0] = perPlan.map(({ bought }) => bought);
        expect(small * 50_000 + big * 100_000).toBe(400_000);
    });
});
