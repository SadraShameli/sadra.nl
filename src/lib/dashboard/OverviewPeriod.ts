import { addDays, startOfDay, subDays } from 'date-fns';

export enum OverviewPeriod {
    Days7 = '7-days',
    Days28 = '28-days',
    Days90 = '90-days',
}

export interface PeriodSpan {
    readonly end: Date;
    readonly start: Date;
}

interface PeriodLayout {
    readonly daysPerSpan: number;
    readonly spans: number;
}

const PERIOD_LAYOUTS: Readonly<Record<OverviewPeriod, PeriodLayout>> = {
    [OverviewPeriod.Days7]: { daysPerSpan: 1, spans: 7 },
    [OverviewPeriod.Days28]: { daysPerSpan: 7, spans: 4 },
    [OverviewPeriod.Days90]: { daysPerSpan: 7, spans: 13 },
};

export function isWithin(at: Date, { end, start }: PeriodSpan): boolean {
    return at >= start && at < end;
}

export function periodSpan(period: OverviewPeriod, now: Date): PeriodSpan {
    const { daysPerSpan, spans } = PERIOD_LAYOUTS[period];
    return {
        end: startOfDay(addDays(now, 1)),
        start: startOfDay(subDays(now, spans * daysPerSpan - 1)),
    };
}

export function periodSpans(period: OverviewPeriod, now: Date): PeriodSpan[] {
    const { daysPerSpan, spans } = PERIOD_LAYOUTS[period];
    const { start } = periodSpan(period, now);
    return Array.from({ length: spans }, (_, index) => ({
        end: startOfDay(addDays(start, (index + 1) * daysPerSpan)),
        start: startOfDay(addDays(start, index * daysPerSpan)),
    }));
}
