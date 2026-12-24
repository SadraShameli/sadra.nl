import { describe, expect, it } from 'vitest';

import {
    dayNumberOf,
    InstrumentSymbol,
    NEW_YORK_FUTURES_RESET,
} from '~/lib/prop-calculator';
import {
    EdgeShape,
    ReplayCalendar,
    SessionClock,
    TradeCostBasis,
    TradeFileError,
    TradeSpread,
} from '~/lib/prop-calculator/replay';

import { MONDAY, moneyPlan, replayOf, trade, tradeOn } from './replayFixtures';

describe('SessionClock', () => {
    const newYork = new SessionClock(NEW_YORK_FUTURES_RESET);
    const prague = new SessionClock({ hour: 0, timeZone: 'Europe/Prague' });

    it.each([
        ['2024-01-08T21:59:00Z', '2024-01-08'],
        ['2024-01-08T22:00:00Z', '2024-01-09'],
        ['2024-07-08T20:59:00Z', '2024-07-08'],
        ['2024-07-08T21:00:00Z', '2024-07-09'],
        ['2024-01-07T23:30:00Z', '2024-01-08'],
        ['2024-01-05T22:30:00Z', '2024-01-08'],
    ])('puts %s in the New York session of %s', (time, session) => {
        expect(newYork.sessionOf(Date.parse(time))).toBe(dayNumberOf(session));
    });

    it('starts the Prague day at midnight there, in winter and summer', () => {
        expect(prague.sessionOf(Date.parse('2024-01-08T22:59:00Z'))).toBe(
            dayNumberOf('2024-01-08'),
        );
        expect(prague.sessionOf(Date.parse('2024-01-08T23:00:00Z'))).toBe(
            dayNumberOf('2024-01-09'),
        );
        expect(prague.sessionOf(Date.parse('2024-07-08T22:00:00Z'))).toBe(
            dayNumberOf('2024-07-09'),
        );
    });
});

describe('ReplayCalendar', () => {
    it('keeps the order of the days inside a block', () => {
        const calendar = new ReplayCalendar(1000, 20, 5);
        const days = Array.from({ length: 200 }, (_, day) =>
            calendar.sourceDayAt(day),
        );
        for (const [index, day] of days.entries()) {
            if (index % 20 === 0) continue;
            expect(day).toBe(((days[index - 1] ?? 0) + 1) % 1000);
        }
        expect(new Set(days.filter((_, index) => index % 20 === 0)).size).toBe(
            10,
        );
    });

    it('draws every day of history about equally often', () => {
        const calendar = new ReplayCalendar(10, 4, 1);
        const seen = Array.from({ length: 10 }, () => 0);
        for (let day = 0; day < 40_000; day++) {
            const source = calendar.sourceDayAt(day);
            seen[source] = (seen[source] ?? 0) + 1;
        }
        expect(Math.min(...seen)).toBeGreaterThan(3800);
        expect(Math.max(...seen)).toBeLessThan(4200);
    });
});

describe('TradeReplay', () => {
    const plan = moneyPlan();

    it('leaves the days without a trade idle, holidays included', () => {
        const replay = replayOf([
            tradeOn(MONDAY, 14, 1),
            tradeOn('2024-01-12', 14, 1),
        ]);
        expect(replay.historyDays).toBe(5);
        const cursor = replay.cursor({ plan, seed: 1, trial: 0 });
        const counts = Array.from(
            { length: 5 },
            () => cursor.nextSession().length,
        );
        expect(counts.toSorted((a, b) => b - a)).toEqual([1, 1, 0, 0, 0]);
    });

    it('counts the idle days before and after the trades when the range is given', () => {
        const replay = replayOf([tradeOn(MONDAY, 14, 1)], {
            range: {
                firstDay: dayNumberOf('2024-01-01'),
                lastDay: dayNumberOf('2024-01-31'),
            },
        });
        expect(replay.historyDays).toBe(23);
    });

    it('takes a share of the mean gross result off every trade and keeps the cost whole', () => {
        const replay = replayOf(
            [
                tradeOn(MONDAY, 14, 1.9, { costR: 0.1 }),
                tradeOn(MONDAY, 15, -1.1, { costR: 0.1 }),
            ],
            { edgeShape: EdgeShape.EveryTrade, edgeShare: 0 },
        );
        const results = replay.trades.map(({ resultR }) => resultR);
        expect(results[0]).toBeCloseTo(1.4, 9);
        expect(results[1]).toBeCloseTo(-1.6, 9);
        expect((results[0] ?? 0) + (results[1] ?? 0)).toBeCloseTo(-0.2, 9);
    });

    it('replaces the measured cost by the alternative one', () => {
        const [first] = replayOf(
            [tradeOn(MONDAY, 14, 1, { costAltR: 0.3, costR: 0.1 })],
            { costBasis: TradeCostBasis.Alternative },
        ).trades;
        expect(first?.resultR).toBeCloseTo(0.8, 9);
        expect(() =>
            replayOf([tradeOn(MONDAY, 14, 1)], {
                costBasis: TradeCostBasis.Alternative,
            }),
        ).toThrow('cost_alt_r');
    });

    it('refuses a trade held over the session end on a plan that must be flat', () => {
        const replay = replayOf([
            trade('2024-01-08T20:00:00Z', '2024-01-09T15:00:00Z', 1),
        ]);
        expect(() =>
            replay.cursor({
                plan: moneyPlan({ holdsOvernight: false }),
                seed: 1,
                trial: 0,
            }),
        ).toThrow('alpha (1)');
    });

    it('refuses an instrument without a modeled contract on a plan sized in contracts', () => {
        const replay = replayOf([
            tradeOn(MONDAY, 14, 1, { instrument: 'XAUUSD' }),
        ]);
        expect(() =>
            replay.cursor({
                plan: moneyPlan({ isSizedInContracts: true }),
                seed: 1,
                trial: 0,
            }),
        ).toThrow(TradeFileError);
    });

    it('sizes each trade with its own instrument and stop', () => {
        const replay = replayOf([
            tradeOn(MONDAY, 14, 1, { instrument: 'MNQ', stopPoints: 40 }),
        ]);
        const cursor = replay.cursor({
            plan: moneyPlan({ isSizedInContracts: true }),
            seed: 1,
            trial: 0,
        });
        const [first] = cursor.nextSession();
        expect(first?.positionSizing?.instrument.symbol).toBe(
            InstrumentSymbol.MNQ,
        );
        expect(first?.positionSizing?.stopPoints).toBe(40);
    });

    describe('streams', () => {
        const trades = [
            tradeOn(MONDAY, 14, 1, { strategy: 'a' }),
            tradeOn(MONDAY, 15, 2, { strategy: 'b' }),
            tradeOn(MONDAY, 16, 3, { strategy: 'c' }),
        ];

        function resultsOf(spread: TradeSpread, streams: number): number[][] {
            const replay = replayOf(trades, { spread, streams });
            return Array.from({ length: streams }, (_, stream) =>
                replay
                    .cursor({ plan, seed: 1, stream, trial: 0 })
                    .nextSession()
                    .map(({ resultR }) => resultR),
            );
        }

        it('gives every account the whole stream when copying', () => {
            expect(resultsOf(TradeSpread.Copy, 2)).toEqual([
                [1, 2, 3],
                [1, 2, 3],
            ]);
        });

        it('splits the strategies over the accounts', () => {
            expect(resultsOf(TradeSpread.Strategies, 2)).toEqual([[1, 3], [2]]);
        });

        it('deals the strategies in alphabetical order, whatever order the file has', () => {
            const names = [
                'sigma_break_nas100_m5',
                'orb2_nas100_m5',
                'gap_break_nas100_m5',
                'first_bar_nas100_m5',
                'noise_nas100_m15',
            ];
            const replay = replayOf(
                names.map((strategy, index) =>
                    tradeOn(MONDAY, 10 + index, 1, { strategy }),
                ),
                { spread: TradeSpread.Strategies, streams: 2 },
            );
            const dealt = [0, 1].map((stream) =>
                replay
                    .cursor({ plan, seed: 1, stream, trial: 0 })
                    .nextSession()
                    .map(({ strategy }) => strategy)
                    .toSorted((a, b) => a.localeCompare(b)),
            );
            expect(dealt).toEqual([
                [
                    'first_bar_nas100_m5',
                    'noise_nas100_m15',
                    'sigma_break_nas100_m5',
                ],
                ['gap_break_nas100_m5', 'orb2_nas100_m5'],
            ]);
        });

        it('deals the trades to the accounts in turn', () => {
            expect(resultsOf(TradeSpread.Turns, 3)).toEqual([[1], [2], [3]]);
        });

        it('refuses more strategy streams than strategies', () => {
            expect(() => resultsOf(TradeSpread.Strategies, 4)).toThrow(
                'Cannot spread 3 strategies over 4 streams',
            );
        });
    });
});
