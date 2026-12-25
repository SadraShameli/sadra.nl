import { subDays } from 'date-fns';

export enum AnalyticsPeriod {
    Days30 = 'days30',
    Days90 = 'days90',
    Year = 'year',
}

export const ANALYTICS_PERIODS: readonly AnalyticsPeriod[] = [
    AnalyticsPeriod.Days30,
    AnalyticsPeriod.Days90,
    AnalyticsPeriod.Year,
];

export const DEFAULT_ANALYTICS_PERIOD = AnalyticsPeriod.Days90;

export const PERIOD_DAYS: Readonly<Record<AnalyticsPeriod, number>> = {
    [AnalyticsPeriod.Days30]: 30,
    [AnalyticsPeriod.Days90]: 90,
    [AnalyticsPeriod.Year]: 365,
};

const YEAR_OF_WHOLE_WEEKS_DAYS = 372;

interface DateRange {
    readonly from: Date;
    readonly to: Date;
}

export function periodRange(period: AnalyticsPeriod, now: Date): DateRange {
    return { from: subDays(now, PERIOD_DAYS[period]), to: now };
}

export function yearRange(now: Date): DateRange {
    return { from: subDays(now, YEAR_OF_WHOLE_WEEKS_DAYS), to: now };
}
