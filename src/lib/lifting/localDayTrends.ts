import { addDays, addWeeks } from 'date-fns';

import { startOfLocalWeek } from '~/lib/lifting/localWeek';
import { type WeekStart } from '~/lib/lifting/types';
import { localIsoDate } from '~/lib/localDate';

const LAST_DAY_OF_WEEK = 6;

export interface WeekTonnage {
    readonly from: string;
    readonly to: string;
    readonly tonnageKg: number;
    readonly workouts: number;
}

interface SessionEstimate {
    readonly e1rm: number;
    readonly startedAt: Date;
}

interface SessionTonnage {
    readonly startedAt: Date;
    readonly tonnageKg: number;
}

export function bestE1rmByLocalDay(
    sessions: readonly SessionEstimate[],
): { date: string; e1rm: number }[] {
    const best = new Map<string, number>();
    for (const { e1rm, startedAt } of sessions) {
        const date = localIsoDate(startedAt);
        best.set(date, Math.max(best.get(date) ?? 0, e1rm));
    }
    return [...best]
        .map(([date, e1rm]) => ({ date, e1rm }))
        .toSorted((a, b) => a.date.localeCompare(b.date));
}

export function tonnageByLocalDay(
    sessions: readonly SessionTonnage[],
): Map<string, number> {
    const totals = new Map<string, number>();
    for (const { startedAt, tonnageKg } of sessions) {
        const date = localIsoDate(startedAt);
        totals.set(date, (totals.get(date) ?? 0) + tonnageKg);
    }
    return totals;
}

export function tonnageByLocalWeek(
    sessions: readonly SessionTonnage[],
    {
        from,
        to,
        weekStart,
    }: {
        readonly from: Date;
        readonly to: Date;
        readonly weekStart: WeekStart;
    },
): readonly WeekTonnage[] {
    const weeks: WeekTonnage[] = [];
    for (
        let start = startOfLocalWeek(from, weekStart);
        start <= to;
        start = addWeeks(start, 1)
    ) {
        const next = addWeeks(start, 1);
        const own = sessions.filter(
            ({ startedAt }) => startedAt >= start && startedAt < next,
        );
        weeks.push({
            from: localIsoDate(start),
            to: localIsoDate(addDays(start, LAST_DAY_OF_WEEK)),
            tonnageKg: own.reduce((sum, { tonnageKg }) => sum + tonnageKg, 0),
            workouts: own.length,
        });
    }
    return weeks;
}
