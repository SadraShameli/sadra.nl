import { describe, expect, it } from 'vitest';

import { dollars, fraction, simulate } from '~/lib/prop-calculator';
import {
    type BankrollTimelineInputs,
    simulateBankrollTimeline,
} from '~/lib/prop-calculator/portfolioTimeline';
import { type ReplayTrade, TradeSpread } from '~/lib/prop-calculator/replay';
import { simulateReplayGroup } from '~/lib/prop-calculator/simulator';

import { moneyPlan, replayOf, simInputs, tradeOn } from './replayFixtures';

const FIRST_MONDAY = Date.parse('2024-01-01T00:00:00Z');
const MS_PER_DAY = 86_400_000;

function dateOf(session: number): string {
    const week = Math.floor(session / 5);
    const day = week * 7 + (session % 5);
    return new Date(FIRST_MONDAY + day * MS_PER_DAY).toISOString().slice(0, 10);
}

function oneBadDayInTen(strategies: readonly string[]): ReplayTrade[] {
    return Array.from({ length: 200 }, (_, session) => session).flatMap(
        (session) =>
            strategies.map((strategy, index) =>
                tradeOn(
                    dateOf(session),
                    14 + index,
                    session % 10 === 9 ? -5 : 1,
                    {
                        strategy,
                    },
                ),
            ),
    );
}

function payoutSpread(copyAccounts: number): number {
    const out = simulateBankrollTimeline(
        timelineInputs({ copyAccounts, trials: 100 }),
    );
    return (out.payoutP90[60] ?? 0) - (out.payoutP10[60] ?? 0);
}

function timelineInputs(
    overrides: Partial<BankrollTimelineInputs> = {},
): BankrollTimelineInputs {
    return {
        bankroll: {
            maxConcurrentAccounts: 4,
            monthlyBudget: null,
            payoutLagDays: 0,
            reinvestFraction: fraction(1),
            roundBudget: null,
            startingBankroll: dollars(20_000),
        },
        dayBudget: 60,
        maxEvalDays: 60,
        plan: moneyPlan(),
        riskPerTrade: 250,
        rrRatio: 2,
        seed: 5,
        tradesPerDay: 50,
        trials: 40,
        winrate: 0.4,
        ...overrides,
    };
}

describe('accounts on the same dates', () => {
    const plan = moneyPlan();

    it('loses every copied account on the same day', () => {
        const replay = replayOf(oneBadDayInTen(['alpha']));
        const group = simulateReplayGroup(
            simInputs(plan, {
                replay,
                riskPerTrade: 250,
                trials: 200,
            }),
            3,
        );
        const [first, second] = group.members;
        expect(first?.out.netValues).toEqual(second?.out.netValues);
        expect(group.pAllLostOnOneDay.value).toBeGreaterThan(0.5);
        expect(group.expectedMostLostInOneDay.value).toBeCloseTo(
            group.pAllLostOnOneDay.value * 3,
            9,
        );
    });

    it('loses accounts with different strategies together when the strategies lose on one day', () => {
        const replay = replayOf(oneBadDayInTen(['alpha', 'beta']), {
            spread: TradeSpread.Strategies,
            streams: 2,
        });
        const group = simulateReplayGroup(
            simInputs(plan, {
                replay,
                riskPerTrade: 250,
                trials: 200,
            }),
            2,
        );
        expect(group.pAllLostOnOneDay.value).toBeGreaterThan(0.5);
    });

    it('does not lose them together when their bad days differ', () => {
        const trades = [
            ...oneBadDayInTen(['alpha']),
            ...oneBadDayInTen(['beta']).map((trade) => ({
                ...trade,
                entryTime: trade.entryTime + 7 * MS_PER_DAY,
                exitTime: trade.exitTime + 7 * MS_PER_DAY,
            })),
        ].toSorted((a, b) => a.entryTime - b.entryTime);
        const group = simulateReplayGroup(
            simInputs(plan, {
                replay: replayOf(trades, {
                    blockDays: 200,
                    spread: TradeSpread.Strategies,
                    streams: 2,
                }),
                riskPerTrade: 250,
                trials: 200,
            }),
            2,
        );
        expect(group.pAllLostOnOneDay.value).toBeLessThan(0.1);
    });

    it('gives every plan and policy the same days for one seed', () => {
        const replay = replayOf(oneBadDayInTen(['alpha']));
        const small = simulate(simInputs(plan, { replay, riskPerTrade: 1 }));
        const harder = moneyPlan({ profitTarget: dollars(3000) });
        const again = simulate(simInputs(harder, { replay, riskPerTrade: 1 }));
        expect(small.finalBalances).toEqual(again.finalBalances);
    });
});

describe('an account bought later', () => {
    it('reads the days the earlier account is on, and loses with it', () => {
        const plan = moneyPlan();
        const replay = replayOf(oneBadDayInTen(['alpha']));
        const early = replay.cursor({ plan, seed: 2, trial: 0 });
        const late = replay.cursor({ plan, seed: 2, startDay: 7, trial: 0 });
        const earlyDays = Array.from({ length: 60 }, () => early.nextSession());
        const lateDays = Array.from({ length: 53 }, () => late.nextSession());
        expect(late.day).toBe(early.day);
        expect(lateDays).toEqual(earlyDays.slice(7));
        expect(lateDays).not.toEqual(earlyDays.slice(0, 53));
    });
});

describe('a bankroll on the same dates', () => {
    const trades = oneBadDayInTen(['alpha']);

    it('starts a later account on the day it is bought, not on the first day', () => {
        const days: number[] = [];
        const replay = replayOf(trades);
        const original = replay.cursor.bind(replay);
        replay.cursor = (options) => {
            days.push(options.startDay ?? 0);
            return original(options);
        };
        simulateBankrollTimeline(timelineInputs({ replay, trials: 1 }));
        expect(Math.max(...days)).toBeGreaterThan(0);
    });

    it('makes copied accounts of one stream exactly one account, times the copies', () => {
        const replay = replayOf(trades);
        const single = simulateBankrollTimeline(
            timelineInputs({
                bankroll: {
                    ...timelineInputs().bankroll,
                    maxConcurrentAccounts: 1,
                    startingBankroll: dollars(5000),
                },
                replay,
            }),
        );
        const copied = simulateBankrollTimeline(
            timelineInputs({ copyAccounts: 4, replay }),
        );
        const lastDay = 60;
        expect(copied.payoutP50[lastDay]).toBeCloseTo(
            4 * (single.payoutP50[lastDay] ?? 0),
            6,
        );
        expect(copied.cumulativeSpendP50[lastDay]).toBeCloseTo(
            4 * (single.cumulativeSpendP50[lastDay] ?? 0),
            6,
        );
    });

    it('widens the spread of a copied win-rate bankroll, because copies fail together', () => {
        expect(payoutSpread(4)).toBeGreaterThan(payoutSpread(1) * 1.2);
    });

    it('refuses more copies than one person may hold', () => {
        expect(() =>
            simulateBankrollTimeline(timelineInputs({ copyAccounts: 5 })),
        ).toThrow('5 copied accounts do not fit the 4 accounts');
    });
});
