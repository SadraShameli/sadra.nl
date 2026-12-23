import { addDays, startOfDay, subDays } from 'date-fns';

import { hasOutcome } from '~/lib/trading/analytics';
import {
    EXECUTION_DEVIATION_VALUES,
    type ExecutionDeviation,
} from '~/lib/trading/types';

import type { OverviewAssessment } from './overview';

const TOP_DEVIATIONS = 3;

export enum AdherenceRange {
    Days7 = '7-days',
    Days28 = '28-days',
    Days90 = '90-days',
}

export interface AdherenceBar {
    readonly date: Date;
    readonly followed: number;
    readonly total: number;
}

export interface DeviationCount {
    readonly deviation: ExecutionDeviation;
    readonly trades: number;
}

export interface PlanAdherence {
    readonly bars: readonly AdherenceBar[];
    readonly deviations: readonly DeviationCount[];
    readonly followed: number;
    readonly total: number;
}

interface BarLayout {
    readonly bars: number;
    readonly daysPerBar: number;
}

const BAR_LAYOUTS: Record<AdherenceRange, BarLayout> = {
    [AdherenceRange.Days7]: { bars: 7, daysPerBar: 1 },
    [AdherenceRange.Days28]: { bars: 4, daysPerBar: 7 },
    [AdherenceRange.Days90]: { bars: 13, daysPerBar: 7 },
};

export function planAdherence(
    assessments: readonly OverviewAssessment[],
    range: AdherenceRange,
    now: Date,
): PlanAdherence {
    const { bars, daysPerBar } = BAR_LAYOUTS[range];
    const firstDay = startOfDay(subDays(now, bars * daysPerBar - 1));
    const answered = assessments.filter(
        (assessment) =>
            hasOutcome(assessment) && assessment.followedPlan !== null,
    );
    const periods = Array.from({ length: bars }, (_, index) => {
        const date = startOfDay(addDays(firstDay, index * daysPerBar));
        const end = startOfDay(addDays(date, daysPerBar));
        return {
            date,
            trades: answered.filter(
                ({ createdAt }) => createdAt >= date && createdAt < end,
            ),
        };
    });
    const trades = periods.flatMap((period) => period.trades);
    return {
        bars: periods.map((period) => ({
            date: period.date,
            followed: followedIn(period.trades),
            total: period.trades.length,
        })),
        deviations: topDeviations(trades),
        followed: followedIn(trades),
        total: trades.length,
    };
}

function followedIn(trades: readonly OverviewAssessment[]): number {
    return trades.filter(({ followedPlan }) => followedPlan === true).length;
}

function topDeviations(
    trades: readonly OverviewAssessment[],
): DeviationCount[] {
    return EXECUTION_DEVIATION_VALUES.map((deviation) => ({
        deviation,
        trades: trades.filter(({ executionDeviations }) =>
            executionDeviations.includes(deviation),
        ).length,
    }))
        .filter((count) => count.trades > 0)
        .toSorted((a, b) => b.trades - a.trades)
        .slice(0, TOP_DEVIATIONS);
}
