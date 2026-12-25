import { addDays, getISODay, parseISO, subDays } from 'date-fns';

import { localIsoDate } from '~/lib/localDate';
import { dateKey, hasOutcome } from '~/lib/trading/analytics';

import type { OverviewAssessment } from './overview';

const WEEKS = 5;
const DAYS_PER_WEEK = 7;
const TRADING_DAYS = 5;

export interface ResultCalendar {
    readonly dayCount: number;
    readonly weeks: readonly ResultWeek[];
}

export interface ResultCell {
    readonly date: string;
    readonly isToday: boolean;
    readonly resultR: null | number;
    readonly tradeCount: number;
}

export interface ResultWeek {
    readonly days: readonly ResultCell[];
    readonly monday: string;
}

export function resultCalendar(
    assessments: readonly OverviewAssessment[],
    now: Date,
): ResultCalendar {
    const today = dateKey(now);
    const resultByDay = new Map<string, number>();
    const tradesByDay = new Map<string, number>();
    for (const { createdAt, outcome, outcomeR } of assessments) {
        const day = dateKey(createdAt);
        tradesByDay.set(day, (tradesByDay.get(day) ?? 0) + 1);
        if (outcomeR === null || !hasOutcome({ outcome })) continue;
        resultByDay.set(day, (resultByDay.get(day) ?? 0) + outcomeR);
    }
    const lastMonday = subDays(parseISO(today), getISODay(parseISO(today)) - 1);
    const weeks = Array.from({ length: WEEKS }, (_, week) => {
        const monday = subDays(lastMonday, (WEEKS - 1 - week) * DAYS_PER_WEEK);
        return {
            days: Array.from({ length: DAYS_PER_WEEK }, (_unused, day) => {
                const date = localIsoDate(addDays(monday, day));
                return {
                    date,
                    isToday: date === today,
                    resultR: resultByDay.get(date) ?? null,
                    tradeCount: tradesByDay.get(date) ?? 0,
                };
            }),
            monday: localIsoDate(monday),
        };
    });
    const hasWeekend = weeks.some(({ days }) =>
        days.slice(TRADING_DAYS).some(({ tradeCount }) => tradeCount > 0),
    );
    const dayCount = hasWeekend ? DAYS_PER_WEEK : TRADING_DAYS;
    return {
        dayCount,
        weeks: weeks.map((week) => ({
            ...week,
            days: week.days.slice(0, dayCount),
        })),
    };
}
