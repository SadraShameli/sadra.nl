import {
    addDays,
    addWeeks,
    max,
    min,
    startOfDay,
    startOfISOWeek,
    subDays,
} from 'date-fns';

export enum OverviewPeriod {
    Days7 = '7-days',
    Days28 = '28-days',
    Days90 = '90-days',
}

export interface PeriodPart extends PeriodSpan {
    readonly date: Date;
}

export interface PeriodSpan {
    readonly end: Date;
    readonly start: Date;
}

interface PeriodLayout {
    readonly days: number;
    readonly isWeekly: boolean;
}

const PERIOD_LAYOUTS: Readonly<Record<OverviewPeriod, PeriodLayout>> = {
    [OverviewPeriod.Days7]: { days: 7, isWeekly: false },
    [OverviewPeriod.Days28]: { days: 28, isWeekly: true },
    [OverviewPeriod.Days90]: { days: 91, isWeekly: true },
};

export function isWeeklyPeriod(period: OverviewPeriod): boolean {
    return PERIOD_LAYOUTS[period].isWeekly;
}

export function isWithin(at: Date, { end, start }: PeriodSpan): boolean {
    return at >= start && at < end;
}

export function periodParts(period: OverviewPeriod, now: Date): PeriodPart[] {
    const { days, isWeekly } = PERIOD_LAYOUTS[period];
    const span = periodSpan(period, now);
    if (!isWeekly) {
        return Array.from({ length: days }, (_, index) => {
            const date = addDays(span.start, index);
            return { date, end: addDays(date, 1), start: date };
        });
    }
    const parts: PeriodPart[] = [];
    for (
        let monday = startOfISOWeek(span.start);
        monday < span.end;
        monday = addWeeks(monday, 1)
    ) {
        parts.push({
            date: monday,
            end: min([addWeeks(monday, 1), span.end]),
            start: max([monday, span.start]),
        });
    }
    return parts;
}

export function periodSpan(period: OverviewPeriod, now: Date): PeriodSpan {
    return {
        end: startOfDay(addDays(now, 1)),
        start: startOfDay(subDays(now, PERIOD_LAYOUTS[period].days - 1)),
    };
}
