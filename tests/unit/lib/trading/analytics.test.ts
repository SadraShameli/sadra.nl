import { describe, expect, it } from 'vitest';

import {
    calendarWeeks,
    componentScoreCorrelation,
    computeStreaks,
    consecutiveTradingDays,
    cumulativeRSeries,
    dayCellGrid,
    dayOfWeekStats,
    drawdownStats,
    equityCurveFromR,
    expectancyR,
    filterAssessments,
    type LightAssessment,
    outcomeDistribution,
    outcomeTally,
    perWindowStats,
    tradeTotals,
    winRateByGrade,
} from '~/lib/trading/analytics';
import { windowKeyOf } from '~/lib/trading/windowGroups';

function assessment(
    daysAgo: number,
    outcomeR: null | number,
    outcome: LightAssessment['outcome'] = 'win',
): LightAssessment {
    const created = new Date('2025-01-01T00:00:00Z');
    created.setUTCDate(created.getUTCDate() + daysAgo);
    return {
        createdAt: created.toISOString(),
        grade: 'A',
        id: `a-${daysAgo}`,
        outcome,
        outcomeR,
        planId: 'p',
        score: 90,
    };
}

describe('equityCurveFromR', () => {
    it('computes running balance and drawdown', () => {
        const rows: LightAssessment[] = [
            assessment(0, 2),
            assessment(1, -1, 'loss'),
            assessment(2, -1, 'loss'),
            assessment(3, 1),
        ];
        const curve = equityCurveFromR(rows, {
            dollarRiskPerTrade: 100,
            startingBalance: 10_000,
        });
        expect(curve).toHaveLength(4);
        expect(curve[0]?.balance).toBe(10_200);
        expect(curve[3]?.balance).toBe(10_100);
        expect(curve[2]?.drawdown).toBeCloseTo((10_200 - 10_000) / 10_200, 4);
    });

    it('includes breakeven (counted, zero contribution)', () => {
        const rows: LightAssessment[] = [
            assessment(0, 0, 'breakeven'),
            assessment(1, 1),
        ];
        const curve = equityCurveFromR(rows, {
            dollarRiskPerTrade: 100,
            startingBalance: 10_000,
        });
        expect(curve).toHaveLength(2);
        expect(curve[0]?.balance).toBe(10_000);
        expect(curve[1]?.balance).toBe(10_100);
    });
});

describe('drawdownStats', () => {
    it('returns zero for an empty curve', () => {
        const s = drawdownStats([]);
        expect(s.maxDrawdownDollars).toBe(0);
        expect(s.maxDrawdownPct).toBe(0);
        expect(s.durationTrades).toBe(0);
    });

    it('reports the worst peak-to-trough drop', () => {
        const points = [
            { balance: 10_000, date: 'a', drawdown: 0 },
            { balance: 10_500, date: 'b', drawdown: 0 },
            { balance: 10_200, date: 'c', drawdown: 0 },
            { balance: 9800, date: 'd', drawdown: 0 },
            { balance: 10_300, date: 'e', drawdown: 0 },
        ];
        const s = drawdownStats(points);
        expect(s.maxDrawdownDollars).toBe(700);
        expect(s.maxDrawdownPct).toBeCloseTo(700 / 10_500, 4);
        expect(s.durationTrades).toBe(3);
    });
});

describe('cumulativeRSeries', () => {
    it('accumulates outcomeR in chronological order', () => {
        const rows: LightAssessment[] = [
            assessment(2, 1),
            assessment(0, 2),
            assessment(1, -1, 'loss'),
        ];
        const series = cumulativeRSeries(rows);
        expect(series).toHaveLength(3);
        expect(series[0]?.cumR).toBe(2);
        expect(series[1]?.cumR).toBe(1);
        expect(series[2]?.cumR).toBe(2);
    });

    it('skips uncounted outcomes (null and unrecognised)', () => {
        const rows: LightAssessment[] = [
            assessment(0, null, null),
            assessment(1, 1),
        ];
        const series = cumulativeRSeries(rows);
        expect(series).toHaveLength(1);
        expect(series[0]?.cumR).toBe(1);
    });
});

describe('computeStreaks', () => {
    it('reports zero streaks on empty input', () => {
        const s = computeStreaks([]);
        expect(s.currentWin).toBe(0);
        expect(s.currentLoss).toBe(0);
        expect(s.bestWin).toBe(0);
        expect(s.bestLoss).toBe(0);
    });

    it('counts the current win streak (most recent trades only)', () => {
        const rows: LightAssessment[] = [
            assessment(0, 2),
            assessment(1, -1, 'loss'),
            assessment(2, 1),
            assessment(3, 2),
        ];
        const s = computeStreaks(rows);
        expect(s.currentWin).toBe(2);
        expect(s.currentLoss).toBe(0);
    });

    it('counts the current loss streak when most recent is a loss', () => {
        const rows: LightAssessment[] = [
            assessment(0, 2),
            assessment(1, -1, 'loss'),
            assessment(2, -1, 'loss'),
        ];
        const s = computeStreaks(rows);
        expect(s.currentLoss).toBe(2);
        expect(s.currentWin).toBe(0);
    });

    it('reports best run lengths across the full history', () => {
        const rows: LightAssessment[] = [
            assessment(0, 1),
            assessment(1, 1),
            assessment(2, 1),
            assessment(3, -1, 'loss'),
            assessment(4, -1, 'loss'),
            assessment(5, 1),
        ];
        const s = computeStreaks(rows);
        expect(s.bestWin).toBe(3);
        expect(s.bestLoss).toBe(2);
    });
});

describe('consecutiveTradingDays', () => {
    const FRIDAY_TO_TUESDAY = [2, 5, 6].map((day) => assessment(day, 1));

    it.each([
        ['on a day with a trade', '2025-01-07T17:00:00Z', 3],
        ['before the first trade of the day', '2025-01-08T17:00:00Z', 3],
        ['after a day without a trade', '2025-01-09T17:00:00Z', 0],
    ])('counts back over the weekend %s', (_moment, now, days) => {
        const rows = FRIDAY_TO_TUESDAY.map((row) => ({
            ...row,
            createdAt: row.createdAt.toString().replace('T00', 'T15'),
        }));
        expect(consecutiveTradingDays(rows, new Date(now))).toBe(days);
    });

    it('counts nothing without results', () => {
        expect(
            consecutiveTradingDays([assessment(0, null, null)], new Date(0)),
        ).toBe(0);
    });
});

describe('componentScoreCorrelation', () => {
    it('returns 5 buckets at 20/40/60/80/100 pct-of-max', () => {
        const buckets = componentScoreCorrelation([], 'mental');
        expect(buckets).toHaveLength(5);
        expect(buckets.map((b) => b.pctOfMax)).toEqual([20, 40, 60, 80, 100]);
    });

    it('skips rows without componentScores', () => {
        const buckets = componentScoreCorrelation(
            [assessment(0, 1), assessment(1, -1, 'loss')],
            'mental',
        );
        for (const b of buckets) expect(b.count).toBe(0);
    });

    it('buckets a row into the right percentile and averages outcomeR', () => {
        const row: LightAssessment = {
            ...assessment(0, 2),
            componentScores: { mental: { earned: 10, max: 10 } },
        };
        const buckets = componentScoreCorrelation([row], 'mental');
        expect(buckets[4]?.count).toBe(1);
        expect(buckets[4]?.avgR).toBe(2);
    });
});

describe('outcomeTally', () => {
    it('counts a win recorded without an R value as an outcome, as the grade and streak figures do', () => {
        const rows = [assessment(0, null)];
        const tally = outcomeTally(rows);
        expect(tally.outcomes).toBe(1);
        expect(tally.withR).toBe(0);
        expect(tally.winRate).toBe(1);
        expect(tally.outcomes).toBe(
            winRateByGrade(rows).reduce((sum, grade) => sum + grade.count, 0),
        );
        expect(computeStreaks(rows).currentWin).toBe(tally.wins);
    });

    it('leaves no-trade and unrecorded rows out and averages R over the outcomes with R', () => {
        const tally = outcomeTally([
            assessment(0, 2),
            assessment(1, null, 'loss'),
            assessment(2, -1, 'loss'),
            assessment(3, null, 'no-trade'),
            assessment(4, null, null),
        ]);
        expect(tally).toEqual({
            avgR: 0.5,
            outcomes: 3,
            sumR: 1,
            winRate: 1 / 3,
            winRateWithR: 0.5,
            wins: 1,
            winsWithR: 1,
            withR: 2,
        });
    });

    it('reports zeros when nothing has an outcome', () => {
        expect(outcomeTally([assessment(0, null, null)])).toEqual({
            avgR: 0,
            outcomes: 0,
            sumR: 0,
            winRate: 0,
            winRateWithR: 0,
            wins: 0,
            winsWithR: 0,
            withR: 0,
        });
    });

    it('keeps the win rate over outcomes with R as its own field, the one expectancyR reports', () => {
        const rows = [
            assessment(0, 2),
            assessment(1, null),
            assessment(2, -1, 'loss'),
            assessment(3, -1, 'loss'),
        ];
        const tally = outcomeTally(rows);
        expect(tally.winRate).toBe(0.5);
        expect(tally.winsWithR).toBe(1);
        expect(tally.winRateWithR).toBe(1 / 3);
        expect(expectancyR(rows)).toEqual({
            avgR: tally.avgR,
            sample: tally.withR,
            winRate: tally.winRateWithR,
        });
    });
});

function cellOf(rows: LightAssessment[], date: string) {
    return dayCellGrid('2026-12', rows)
        .flat()
        .find((cell) => cell.date === date);
}

function on(
    createdAt: string,
    outcome: LightAssessment['outcome'],
    outcomeR: null | number = null,
): LightAssessment {
    return {
        ...assessment(0, outcomeR, outcome),
        createdAt,
        id: `${createdAt}-${String(outcome)}`,
    };
}

describe('dayCellGrid', () => {
    it('counts every trade of a day once, also open ones and trades that were not taken', () => {
        const cell = cellOf(
            [
                on('2026-12-02T15:00:00Z', 'loss', -1),
                on('2026-12-02T15:10:00Z', null),
                on('2026-12-02T15:20:00Z', 'no-trade'),
                on('2026-12-02T15:30:00Z', 'win', 2),
                on('2026-12-02T15:40:00Z', 'breakeven', 0),
            ],
            '2026-12-02',
        );
        expect(cell).toMatchObject({
            breakevens: 1,
            losses: 1,
            noTrades: 1,
            open: 1,
            total: 5,
            wins: 1,
        });
    });

    it('adds up only the R of results and says how many had one', () => {
        expect(
            cellOf(
                [
                    on('2026-12-11T15:00:00Z', null),
                    on('2026-12-11T15:10:00Z', 'no-trade', 3),
                ],
                '2026-12-11',
            ),
        ).toMatchObject({ rSum: 0, withR: 0 });
        expect(
            cellOf(
                [
                    on('2026-12-15T15:00:00Z', 'win', 2),
                    on('2026-12-15T15:10:00Z', 'loss', -1.5),
                    on('2026-12-15T15:20:00Z', 'loss'),
                ],
                '2026-12-15',
            ),
        ).toMatchObject({ rSum: 0.5, withR: 2 });
    });
});

describe('perWindowStats', () => {
    it('lists the windows in the order of the day, unknown ones last', () => {
        const windows = [
            { end: '10:10', id: 'w1', label: 'AM first', start: '09:50' },
            { end: '11:10', id: 'w2', label: 'AM second', start: '10:50' },
            { end: '14:10', id: 'w3', label: 'PM first', start: '13:50' },
        ];
        const rows = ['gone', 'w2', 'w3', 'w1'].map((windowId, index) => ({
            ...assessment(index, 1),
            window: windows.find(({ id }) => id === windowId),
            windowId,
        }));
        expect(perWindowStats(rows).map(({ windowId }) => windowId)).toEqual([
            'w1',
            'w2',
            'w3',
            'gone',
        ]);
    });

    it('keeps windows of two plans apart unless they are truly equal', () => {
        const inWindow = (
            daysAgo: number,
            planId: string,
            label: string,
            start: string,
            outcome: LightAssessment['outcome'] = 'win',
        ) => ({
            ...assessment(daysAgo, 1, outcome),
            planId,
            window: { label, start },
            windowId: 'w2',
        });
        const stats = perWindowStats([
            inWindow(0, 'one', 'AM second', '10:50'),
            inWindow(1, 'two', 'AM second', '10:50', 'loss'),
            inWindow(2, 'two', 'Late morning', '10:45', 'loss'),
        ]);
        expect(
            stats.map(({ count, label, planIds, winRate }) => ({
                count,
                label,
                planIds,
                winRate,
            })),
        ).toEqual([
            { count: 1, label: 'Late morning', planIds: ['two'], winRate: 0 },
            {
                count: 2,
                label: 'AM second',
                planIds: ['one', 'two'],
                winRate: 0.5,
            },
        ]);
    });
});

describe('filterAssessments', () => {
    it('finds the trades of one window, not those of another plan with the same id', () => {
        const first = windowKeyOf({
            id: 'w2',
            label: 'AM second',
            start: '10:50',
        });
        const late = windowKeyOf({
            id: 'w2',
            label: 'Late morning',
            start: '10:45',
        });
        const rows = [first, late].map((windowKey, index) => ({
            ...assessment(index, 1),
            windowId: 'w2',
            windowKey,
        }));
        expect(
            filterAssessments(rows, { windowKeys: [late] }).map(({ id }) => id),
        ).toEqual(['a-1']);
    });
});

describe('outcomeDistribution', () => {
    it('takes the shares over the same trades as the win rate', () => {
        const rows = [
            assessment(0, 1, 'win'),
            assessment(1, -1, 'loss'),
            assessment(2, null, 'no-trade'),
            assessment(3, null, 'no-trade'),
            assessment(4, null, null),
        ];
        expect(outcomeDistribution(rows)).toEqual([
            { count: 1, outcome: 'win', share: outcomeTally(rows).winRate },
            { count: 1, outcome: 'loss', share: 0.5 },
            { count: 0, outcome: 'breakeven', share: 0 },
            { count: 2, outcome: 'no-trade', share: null },
        ]);
    });
});

describe('calendarWeeks', () => {
    const rows = [
        on('2026-08-01T15:00:00Z', 'win', 1),
        on('2026-08-03T15:00:00Z', 'loss', -1),
        on('2026-08-09T23:30:00Z', 'win', 2),
        on('2026-07-31T15:00:00Z', 'win', 9),
    ];

    it('keeps trades of the weekend in the total of their week', () => {
        const weeks = calendarWeeks('2026-08', rows);
        expect(weeks.every(({ days }) => days.length === 5)).toBe(true);
        expect(
            weeks.map(({ weekend }) => weekend.map(({ date }) => date)),
        ).toEqual([['2026-08-01'], ['2026-08-09'], [], [], [], []]);
        expect(weeks[1]?.totals).toMatchObject({
            losses: 1,
            rSum: 1,
            total: 2,
            wins: 1,
        });
    });

    it('adds up to the month, without the days of the month before', () => {
        expect(
            tradeTotals(
                calendarWeeks('2026-08', rows).map(({ totals }) => totals),
            ),
        ).toMatchObject({ rSum: 2, total: 3 });
    });

    it('leaves out a week that only has an empty weekend', () => {
        expect(calendarWeeks('2026-08', [])).toHaveLength(5);
    });
});

describe('the figures of the calendar', () => {
    it('stay equal with only the fields the calendar gets', () => {
        const whole = [
            assessment(0, 2),
            assessment(1, -1, 'loss'),
            assessment(1, 0, 'breakeven'),
            assessment(9, null, null),
            assessment(9, 1.25),
        ];
        const light = whole.map(({ createdAt, grade, outcome, outcomeR }) => ({
            createdAt,
            grade,
            outcome,
            outcomeR,
        }));
        expect(calendarWeeks('2025-01', light)).toStrictEqual(
            calendarWeeks('2025-01', whole),
        );
        expect(computeStreaks(light)).toStrictEqual(computeStreaks(whole));
        expect(dayOfWeekStats(light)).toStrictEqual(dayOfWeekStats(whole));
    });
});
