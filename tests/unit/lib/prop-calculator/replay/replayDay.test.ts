import { describe, expect, it } from 'vitest';

import {
    type AccountState,
    DailyLossLimitBreachEffect,
    DailyLossLimitKind,
    type DayStopRule,
    DayStopRuleKind,
    dollars,
    EodTrailingDrawdown,
    flatDayPolicy,
    fraction,
    INSTRUMENTS,
    InstrumentSymbol,
    IntradayTrailingDrawdown,
    type Plan,
    points,
    policySizingOf,
    RungSizing,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    fixedWinRateTrades,
    ReplayCursor,
    ReplayTally,
    type ReplayTrade,
    SessionClock,
    sessionTradesOf,
    SignalOutcome,
} from '~/lib/prop-calculator/replay';
import {
    LossStreak,
    newPhaseStats,
    runDay,
    TradeTotals,
} from '~/lib/prop-calculator/simulator';

import { MONDAY, moneyPlan, replayOf, trade, tradeOn } from './replayFixtures';

interface PlayOptions {
    readonly commission?: number;
    readonly giveUpBelowRoom?: number;
    readonly risk?: number;
    readonly roundsUp?: boolean;
    readonly state?: AccountState;
    readonly stopRule?: DayStopRule;
}

interface PlayOutcome {
    readonly busted: boolean;
    readonly cursor: ReplayCursor;
    readonly state: AccountState;
    readonly tally: ReplayTally;
}

function noDraws(): number {
    throw new Error('a replay draws nothing from the trade rng');
}

function play(
    plan: Plan,
    trades: readonly ReplayTrade[],
    days: number,
    options: PlayOptions = {},
): PlayOutcome {
    const tally = new ReplayTally();
    const cursor = new ReplayCursor({
        calendar: { sourceDayAt: (day) => day },
        commissionPerContract: options.commission ?? 0,
        diary: null,
        giveUpBelowRoom: options.giveUpBelowRoom ?? 0,
        roundsUpToOneContract: options.roundsUp ?? false,
        seed: 0,
        sessions: sessionTradesOf({
            clock: new SessionClock(plan.sessionReset),
            fallbackInstrument: InstrumentSymbol.NQ,
            holdsOvernight: plan.holdsOvernight,
            isSizedInContracts: plan.isSizedInContracts,
            planLabel: plan.label,
            range: replayOf(trades).range,
            trades,
        }),
        startDay: 0,
        tally,
        trial: 0,
    });
    const state = options.state ?? plan.initialState();
    const totals = new TradeTotals();
    const stats = newPhaseStats(state.balance, totals, new LossStreak(totals));
    let isBusted = false;
    for (let day = 0; !isBusted && day < days; day++) {
        isBusted = runDay({
            commission: dollars(0),
            dayPolicy: flatDayPolicy(
                options.risk ?? 100,
                50,
                options.stopRule,
                policySizingOf(TradingPhase.Eval),
            ),
            phase: TradingPhase.Eval,
            plan,
            positionSizing: null,
            replay: cursor,
            rng: noDraws,
            rrRatio: 2,
            rungSizing: RungSizing.CapToCushion,
            state,
            stats,
            winrate: fraction(0.4),
        }).busted;
    }
    return { busted: isBusted, cursor, state, tally };
}

function profitOf({ state }: PlayOutcome): number {
    return state.balance - state.startingBalance;
}

const OVERLAPPING_WINNERS = [
    trade('2024-01-08T14:00:00Z', '2024-01-08T18:00:00Z', 1, {
        worstOpenR: -1.05,
    }),
    trade('2024-01-08T15:00:00Z', '2024-01-08T17:00:00Z', 1, {
        strategy: 'beta',
        worstOpenR: -1.05,
    }),
];

describe('runDay with a replay', () => {
    it('adds up the results of the day in money', () => {
        const outcome = play(
            moneyPlan(),
            [tradeOn(MONDAY, 14, 2), tradeOn(MONDAY, 15, -1.05)],
            1,
        );
        expect(profitOf(outcome)).toBeCloseTo(95, 9);
        expect(outcome.state.tradingDays).toBe(1);
    });

    it('loses the account when open losses of overlapping trades reach the floor together', () => {
        const outcome = play(moneyPlan(), OVERLAPPING_WINNERS, 1, {
            risk: 500,
            state: { ...moneyPlan().initialState(), threshold: 49_450 },
        });
        expect(outcome.busted).toBe(true);
        expect(outcome.state.balance).toBe(49_450);
        expect(outcome.cursor.lostOn).toEqual([0]);
    });

    it('keeps the account when the same trades do not overlap', () => {
        const apart = [
            tradeOn(MONDAY, 14, 1, { worstOpenR: -1.05 }),
            tradeOn(MONDAY, 16, 1, { worstOpenR: -1.05 }),
        ];
        const outcome = play(moneyPlan(), apart, 1, {
            risk: 500,
            state: { ...moneyPlan().initialState(), threshold: 49_450 },
        });
        expect(outcome.busted).toBe(false);
        expect(profitOf(outcome)).toBe(1000);
    });

    it('sizes a second trade to the room the first one leaves', () => {
        const outcome = play(
            moneyPlan(),
            [
                trade('2024-01-08T14:00:00Z', '2024-01-08T18:00:00Z', 1),
                trade('2024-01-08T15:00:00Z', '2024-01-08T17:00:00Z', 1),
            ],
            1,
            { risk: 700 },
        );
        expect(profitOf(outcome)).toBe(1000);
    });

    it('books the loss at a soft daily limit and ends the day, even for a trade that later wins', () => {
        const plan = moneyPlan({
            evalDailyLossLimit: {
                amount: dollars(500),
                kind: DailyLossLimitKind.Flat,
            },
        });
        const outcome = play(
            plan,
            [
                trade('2024-01-08T14:00:00Z', '2024-01-08T18:00:00Z', 3, {
                    worstOpenR: -1.2,
                }),
                tradeOn(MONDAY, 19, 3),
            ],
            1,
            { risk: 450 },
        );
        expect(outcome.busted).toBe(false);
        expect(profitOf(outcome)).toBe(-500);
        expect(outcome.tally.countOf(SignalOutcome.Placed)).toBe(1);
    });

    it('loses the account at a hard daily limit', () => {
        const plan = moneyPlan({
            evalDailyLossLimit: {
                amount: dollars(500),
                kind: DailyLossLimitKind.Flat,
            },
            evalDailyLossLimitBreach: DailyLossLimitBreachEffect.Terminate,
        });
        const outcome = play(
            plan,
            [tradeOn(MONDAY, 14, 3, { worstOpenR: -1.2 })],
            1,
            { risk: 450 },
        );
        expect(outcome.busted).toBe(true);
        expect(profitOf(outcome)).toBe(-500);
    });

    it('raises a floor that trails open profit by the best open result', () => {
        const drawdown = new IntradayTrailingDrawdown({
            amount: dollars(1000),
        });
        const trades = [tradeOn(MONDAY, 14, -1, { bestOpenR: 3 })];
        const outcome = play(
            moneyPlan({ drawdown, fundedDrawdown: drawdown }),
            trades,
            1,
            { risk: 200 },
        );
        expect(outcome.state.threshold).toBe(49_600);
        const eod = new EodTrailingDrawdown({ amount: dollars(1000) });
        expect(
            play(moneyPlan({ drawdown: eod, fundedDrawdown: eod }), trades, 1, {
                risk: 200,
            }).state.threshold,
        ).toBe(49_000);
    });

    it('places whole contracts, rounded down, and pays the commission of each', () => {
        const plan = moneyPlan({ isSizedInContracts: true });
        const outcome = play(
            plan,
            [tradeOn(MONDAY, 14, 2, { instrument: 'MNQ', stopPoints: 40 })],
            1,
            { commission: 2, risk: 250 },
        );
        expect(profitOf(outcome)).toBe(3 * 80 * 2 - 3 * 2);
    });

    it('skips and counts a trade whose one contract risks more than asked', () => {
        const plan = moneyPlan({ isSizedInContracts: true });
        const outcome = play(plan, [tradeOn(MONDAY, 14, 2)], 1, { risk: 150 });
        expect(profitOf(outcome)).toBe(0);
        expect(outcome.state.tradingDays).toBe(0);
        expect(outcome.tally.shares('alpha')).toMatchObject({
            belowOneContract: 1,
            taken: 0,
        });
    });

    it('keeps a trade out when less than one contract fits the room', () => {
        const plan = moneyPlan({ isSizedInContracts: true });
        const outcome = play(plan, [tradeOn(MONDAY, 14, 2)], 1, {
            risk: 250,
            state: { ...plan.initialState(), threshold: 49_850 },
        });
        expect(profitOf(outcome)).toBe(0);
        expect(outcome.tally.shares().noRoom).toBe(1);
    });

    it('rounds up to one contract only when asked, and reports the risk it took', () => {
        const plan = moneyPlan({ isSizedInContracts: true });
        const outcome = play(plan, [tradeOn(MONDAY, 14, 2)], 1, {
            risk: 150,
            roundsUp: true,
        });
        expect(profitOf(outcome)).toBe(400);
        expect(outcome.tally.shares().roundedUp).toBe(1);
        expect(outcome.tally.meanRoundedUpRisk).toEqual({
            asked: 150,
            taken: 200,
        });
    });

    it('books a trade held over days on the day it closes and counts its open loss until then', () => {
        const held = trade('2024-01-08T20:00:00Z', '2024-01-10T15:00:00Z', 2, {
            worstOpenR: -0.9,
        });
        const open = play(moneyPlan(), [held], 2);
        expect(profitOf(open)).toBe(0);
        expect(open.cursor.open).toHaveLength(1);
        const flat = tradeOn('2024-01-10', 20, 0.5);
        const closed = play(moneyPlan(), [held, flat], 3);
        expect(profitOf(closed)).toBe(250);
    });

    it('stops entering after the day stop but lets open trades run', () => {
        const outcome = play(
            moneyPlan(),
            [
                trade('2024-01-08T14:00:00Z', '2024-01-08T19:00:00Z', 1),
                trade('2024-01-08T14:30:00Z', '2024-01-08T15:00:00Z', 1),
                tradeOn(MONDAY, 16, 5),
            ],
            1,
            { stopRule: { kind: DayStopRuleKind.FirstWin } },
        );
        expect(profitOf(outcome)).toBe(200);
    });

    it('gives the win-rate engine its own account, day by day, on the same outcomes', () => {
        const drawdown = new EodTrailingDrawdown({ amount: dollars(2000) });
        const plan = moneyPlan({
            drawdown,
            evalDailyLossLimit: {
                amount: dollars(1000),
                kind: DailyLossLimitKind.Flat,
            },
            fundedDrawdown: drawdown,
            isSizedInContracts: true,
        });
        const stopRule = { kind: DayStopRuleKind.DayGreen } as const;
        const seeds = Array.from({ length: 40 }, (_, seed) => seed);
        const runs = seeds.map((seed) => {
            const trades = fixedWinRateTrades({
                days: 40,
                firstDay: 19_730,
                rrRatio: 2,
                seed,
                stopPoints: 25,
                tradesPerDay: 4,
                winrate: 0.4,
            });
            const state = plan.initialState();
            const totals = new TradeTotals();
            const stats = newPhaseStats(
                state.balance,
                totals,
                new LossStreak(totals),
            );
            let isBusted = false;
            let days = 0;
            while (!isBusted && days < 40) {
                const firstTrade = days * 4;
                isBusted = runDay({
                    commission: dollars(0),
                    dayPolicy: flatDayPolicy(
                        500,
                        4,
                        stopRule,
                        policySizingOf(TradingPhase.Eval),
                    ),
                    phase: TradingPhase.Eval,
                    plan,
                    positionSizing: {
                        instrument: INSTRUMENTS[InstrumentSymbol.NQ],
                        stopPoints: points(25),
                    },
                    rng: noDraws,
                    rrRatio: 2,
                    rungSizing: RungSizing.CapToCushion,
                    state,
                    stats,
                    tradeRng: (index) => () =>
                        (trades[firstTrade + index]?.resultR ?? 0) > 0 ? 0 : 1,
                    winrate: fraction(0.4),
                }).busted;
                days += 1;
                const replayed = play(plan, trades, days, {
                    risk: 500,
                    stopRule,
                });
                expect(replayed.state).toEqual(state);
                expect(replayed.busted).toBe(isBusted);
            }
            return { busted: isBusted, days };
        });
        expect(runs.some(({ busted }) => busted)).toBe(true);
        expect(
            runs.reduce((total, { days }) => total + days, 0),
        ).toBeGreaterThan(200);
    });
});
