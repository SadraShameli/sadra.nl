import { type ProgramSchedule } from '~/lib/lifting/types';

export interface ProgramPosition {
    readonly day: number;
    readonly week: number;
}

export interface ProgramProgress {
    readonly completedDays: number;
    readonly percent: number;
    readonly totalDays: number;
}

export function positionWithin(
    { weeks }: ProgramSchedule,
    { day, week }: ProgramPosition,
): ProgramPosition {
    const shownWeek = Math.min(week, weeks.length);
    const days = weeks[shownWeek - 1]?.days.length ?? 1;
    return {
        day: shownWeek < week ? days : Math.min(day, days),
        week: shownWeek,
    };
}

export function programProgress(
    { weeks }: ProgramSchedule,
    { day, week }: ProgramPosition,
): ProgramProgress {
    const counts = weeks.map(({ days }) => days.length);
    const totalDays = sumOf(counts);
    const completedDays = sumOf(counts.slice(0, week - 1)) + (day - 1);
    return {
        completedDays,
        percent: totalDays === 0 ? 0 : (completedDays / totalDays) * 100,
        totalDays,
    };
}

function sumOf(counts: readonly number[]): number {
    return counts.reduce((total, count) => total + count, 0);
}
