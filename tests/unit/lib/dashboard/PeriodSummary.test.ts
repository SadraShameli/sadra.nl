import { describe, expect, it } from 'vitest';

import {
    type OverviewPayout,
    OverviewPeriod,
    summarizePeriod,
} from '~/lib/dashboard';
import { usdCents } from '~/lib/prop-accounts/core';

import { assessment, workout } from './overviewFixtures';

const NOW = new Date(2026, 11, 24, 14, 0);

function at(day: number, hour = 10): Date {
    return new Date(2026, 11, day, hour);
}

function payout(paidOn: string, cents: number): OverviewPayout {
    return { accountLabel: 'Funded 50K', cents: usdCents(cents), paidOn };
}

const NOTHING = { assessments: [], payouts: [], workouts: [] };

describe('summarizePeriod', () => {
    it('adds the results up per day, oldest first', () => {
        const { resultCount, resultDays, resultR } = summarizePeriod(
            {
                ...NOTHING,
                assessments: [
                    assessment({ createdAt: at(24), outcomeR: 2 }),
                    assessment({
                        createdAt: at(23, 15),
                        outcome: 'loss',
                        outcomeR: -1,
                    }),
                    assessment({ createdAt: at(23, 9), outcomeR: 3 }),
                    assessment({ createdAt: at(22), outcomeR: null }),
                ],
            },
            OverviewPeriod.Days7,
            NOW,
        );
        expect(resultDays).toEqual([
            { date: new Date(2026, 11, 23), totalR: 2 },
            { date: new Date(2026, 11, 24), totalR: 4 },
        ]);
        expect(resultR).toBe(4);
        expect(resultCount).toBe(3);
    });

    it('puts an evening trade on its New York day, like the calendar', () => {
        const evening = assessment({
            createdAt: new Date('2026-12-23T18:30:00-05:00'),
            outcomeR: 2,
        });
        const afterMidnight = assessment({
            createdAt: new Date('2026-12-23T21:30:00-05:00'),
            outcomeR: 1,
        });
        const { adherence, resultDays } = summarizePeriod(
            { ...NOTHING, assessments: [afterMidnight, evening] },
            OverviewPeriod.Days7,
            NOW,
        );
        expect(resultDays).toEqual([
            { date: new Date(2026, 11, 23), totalR: 3 },
        ]);
        expect(adherence.map(({ total }) => total)).toEqual([
            0, 0, 0, 0, 0, 2, 0,
        ]);
    });

    it('counts a trade without an outcome nowhere', () => {
        const summary = summarizePeriod(
            {
                ...NOTHING,
                assessments: [
                    assessment({
                        createdAt: at(24),
                        followedPlan: null,
                        outcome: null,
                        outcomeR: null,
                    }),
                ],
            },
            OverviewPeriod.Days7,
            NOW,
        );
        expect(summary).toMatchObject({
            judged: 0,
            outcomes: 0,
            resultCount: 0,
            wins: 0,
        });
    });

    it('keeps the first day of the period and drops the day before it', () => {
        const assessments = [
            assessment({ createdAt: new Date('2026-12-18T00:00:00-05:00') }),
            assessment({ createdAt: new Date('2026-12-17T23:59:00-05:00') }),
        ];
        const outcomesIn = (period: OverviewPeriod) =>
            summarizePeriod({ ...NOTHING, assessments }, period, NOW).outcomes;
        expect(outcomesIn(OverviewPeriod.Days7)).toBe(1);
        expect(outcomesIn(OverviewPeriod.Days28)).toBe(2);
    });

    it('spreads the plan bars over the period and names the common slip', () => {
        const { adherence, followed, judged, topDeviation } = summarizePeriod(
            {
                ...NOTHING,
                assessments: [
                    assessment({ createdAt: at(24) }),
                    assessment({
                        createdAt: at(24, 11),
                        executionDeviations: ['entered-late'],
                        followedPlan: false,
                    }),
                ],
            },
            OverviewPeriod.Days7,
            NOW,
        );
        expect(adherence).toHaveLength(7);
        expect(adherence.at(-1)).toEqual({
            date: new Date(2026, 11, 24),
            followed: 1,
            total: 2,
        });
        expect({ followed, judged }).toEqual({ followed: 1, judged: 2 });
        expect(topDeviation).toBe('entered-late');
    });

    it('keeps an open workout out of the finished ones and their sets', () => {
        const summary = summarizePeriod(
            {
                ...NOTHING,
                workouts: [
                    workout({ endedAt: at(24, 11), startedAt: at(24) }),
                    workout({ endedAt: null, setCount: 9, startedAt: at(23) }),
                ],
            },
            OverviewPeriod.Days7,
            NOW,
        );
        expect(summary).toMatchObject({
            finishedWorkouts: 1,
            openWorkouts: 1,
            sets: 20,
        });
        expect(summary.workouts.at(-1)?.workouts).toBe(1);
    });

    it('adds up only the payouts of the period', () => {
        const payouts = [
            payout('2026-12-23', 135_000),
            payout('2026-11-01', 90_000),
        ];
        const paidIn = (period: OverviewPeriod) =>
            summarizePeriod({ ...NOTHING, payouts }, period, NOW).payoutCents;
        expect(paidIn(OverviewPeriod.Days28)).toBe(135_000);
        expect(paidIn(OverviewPeriod.Days90)).toBe(225_000);
    });

    it('starts every weekly bar on Monday and loses no trade at the edges', () => {
        const assessments = [
            assessment({ createdAt: new Date(2026, 10, 27, 9) }),
            assessment({ createdAt: new Date(2026, 10, 29, 9) }),
            assessment({ createdAt: new Date(2026, 10, 30, 9) }),
            assessment({ createdAt: at(24) }),
        ];
        const { adherence, isWeekly, judged } = summarizePeriod(
            { ...NOTHING, assessments },
            OverviewPeriod.Days28,
            NOW,
        );
        expect(isWeekly).toBe(true);
        expect(adherence.map(({ date }) => date)).toEqual([
            new Date(2026, 10, 23),
            new Date(2026, 10, 30),
            new Date(2026, 11, 7),
            new Date(2026, 11, 14),
            new Date(2026, 11, 21),
        ]);
        expect(adherence.map(({ total }) => total)).toEqual([2, 1, 0, 0, 1]);
        expect(judged).toBe(4);
    });
});
