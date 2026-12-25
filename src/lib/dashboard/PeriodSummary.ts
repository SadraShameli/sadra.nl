import { isSameDay, parseISO } from 'date-fns';

import { COUNTED_OUTCOMES, dateKey } from '~/lib/trading/analytics';
import {
    EXECUTION_DEVIATION_VALUES,
    type ExecutionDeviation,
} from '~/lib/trading/types';

import type { OverviewAssessment, ProfileOverview } from './overview';

import {
    isWeeklyPeriod,
    isWithin,
    type OverviewPeriod,
    periodParts,
    periodSpan,
} from './OverviewPeriod';

export interface AdherenceBar {
    readonly date: Date;
    readonly followed: number;
    readonly total: number;
}

export interface PeriodSummary {
    readonly adherence: readonly AdherenceBar[];
    readonly finishedWorkouts: number;
    readonly followed: number;
    readonly isWeekly: boolean;
    readonly judged: number;
    readonly openWorkouts: number;
    readonly outcomes: number;
    readonly payoutCents: number;
    readonly resultCount: number;
    readonly resultDays: readonly ResultDay[];
    readonly resultR: number;
    readonly sets: number;
    readonly topDeviation: ExecutionDeviation | null;
    readonly wins: number;
    readonly workouts: readonly WorkoutBar[];
}

export interface ResultDay {
    readonly date: Date;
    readonly totalR: number;
}

export interface WorkoutBar {
    readonly date: Date;
    readonly workouts: number;
}

const COUNTED: ReadonlySet<null | string> = new Set(COUNTED_OUTCOMES);

export function summarizePeriod(
    overview: Pick<ProfileOverview, 'assessments' | 'payouts' | 'workouts'>,
    period: OverviewPeriod,
    now: Date,
): PeriodSummary {
    const span = periodSpan(period, now);
    const parts = periodParts(period, now);
    const planNow = planDay(now);
    const planSpan = periodSpan(period, planNow);
    const trades = overview.assessments.filter(
        ({ createdAt, outcome }) =>
            COUNTED.has(outcome) && isWithin(planDay(createdAt), planSpan),
    );
    const judged = trades.filter(({ followedPlan }) => followedPlan !== null);
    const workouts = overview.workouts.filter(({ startedAt }) =>
        isWithin(startedAt, span),
    );
    const finished = workouts.filter(({ endedAt }) => endedAt !== null);
    const resultDays = cumulativeResult(trades);
    return {
        adherence: periodParts(period, planNow).map((part) => {
            const inPart = judged.filter(({ createdAt }) =>
                isWithin(planDay(createdAt), part),
            );
            return {
                date: part.date,
                followed: followedIn(inPart),
                total: inPart.length,
            };
        }),
        finishedWorkouts: finished.length,
        followed: followedIn(judged),
        isWeekly: isWeeklyPeriod(period),
        judged: judged.length,
        openWorkouts: workouts.length - finished.length,
        outcomes: trades.length,
        payoutCents: overview.payouts
            .filter(({ paidOn }) => isWithin(parseISO(paidOn), span))
            .reduce((sum, { cents }) => sum + cents, 0),
        resultCount: trades.filter(({ outcomeR }) => outcomeR !== null).length,
        resultDays,
        resultR: resultDays.at(-1)?.totalR ?? 0,
        sets: finished.reduce((sum, { setCount }) => sum + setCount, 0),
        topDeviation: topDeviationIn(judged),
        wins: trades.filter(({ outcome }) => outcome === 'win').length,
        workouts: parts.map((part) => ({
            date: part.date,
            workouts: finished.filter(({ startedAt }) =>
                isWithin(startedAt, part),
            ).length,
        })),
    };
}

function cumulativeResult(
    trades: readonly OverviewAssessment[],
): readonly ResultDay[] {
    const days: ResultDay[] = [];
    let totalR = 0;
    const oldestFirst = trades.toSorted(
        (one, other) => one.createdAt.getTime() - other.createdAt.getTime(),
    );
    for (const { createdAt, outcomeR } of oldestFirst) {
        if (outcomeR === null) continue;
        totalR += outcomeR;
        const date = planDay(createdAt);
        const last = days.at(-1);
        if (last !== undefined && isSameDay(last.date, date)) days.pop();
        days.push({ date, totalR });
    }
    return days;
}

function followedIn(trades: readonly OverviewAssessment[]): number {
    return trades.filter(({ followedPlan }) => followedPlan === true).length;
}

function planDay(at: Date): Date {
    return parseISO(dateKey(at));
}

function topDeviationIn(
    trades: readonly OverviewAssessment[],
): ExecutionDeviation | null {
    const [top] = EXECUTION_DEVIATION_VALUES.map((deviation) => ({
        count: trades.filter(({ executionDeviations }) =>
            executionDeviations.includes(deviation),
        ).length,
        deviation,
    })).toSorted((one, other) => other.count - one.count);
    return top === undefined || top.count === 0 ? null : top.deviation;
}
