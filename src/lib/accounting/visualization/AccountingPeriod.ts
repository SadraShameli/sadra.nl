import { z } from 'zod';

export const accountingDateRangeSchema = z
    .object({ from: z.iso.date(), to: z.iso.date() })
    .refine(({ from, to }) => from <= to, {
        message: 'End date must be on or after the start date',
        path: ['to'],
    });

export enum AccountingGrouping {
    Day = 'day',
    Month = 'month',
    Quarter = 'quarter',
    Week = 'week',
    Year = 'year',
}

export interface AccountingChartPeriod extends AccountingDateRange {
    readonly label: string;
}

export type AccountingDateRange = z.infer<typeof accountingDateRangeSchema>;

export const MAX_ACCOUNTING_PERIODS = 48;

const GROUPINGS = [
    { defaultLimit: 31, grouping: AccountingGrouping.Day },
    { defaultLimit: 16, grouping: AccountingGrouping.Week },
    { defaultLimit: 24, grouping: AccountingGrouping.Month },
    { defaultLimit: 24, grouping: AccountingGrouping.Quarter },
    { defaultLimit: Infinity, grouping: AccountingGrouping.Year },
];
const DAYS_PER_WEEK = 7;
const DAYS_BEFORE_EPOCH_IN_ISO_WEEK = 3;
const MS_PER_DAY = 86_400_000;
const MONTHS_PER_YEAR = 12;
const MONTHLY_GROUPING_MAX_YEARS = 10;
const MONTHS_PER_PERIOD = {
    [AccountingGrouping.Month]: 1,
    [AccountingGrouping.Quarter]: 3,
    [AccountingGrouping.Year]: MONTHS_PER_YEAR,
};
const ISO_DATE_LENGTH = 10;
const ISO_YEAR_LENGTH = 4;
const UTC_MONTH_LABEL = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    timeZone: 'UTC',
});

export function accountingChartPeriods(
    range: AccountingDateRange,
    grouping: AccountingGrouping,
): AccountingChartPeriod[] {
    const from = Date.parse(range.from);
    const to = Date.parse(range.to);
    const first = periodIndex(from, grouping);
    const last = periodIndex(to, grouping);
    const count = last - first + 1;
    const limit = maxPeriodCount(grouping);

    if (count > limit && grouping !== AccountingGrouping.Year) {
        throw new RangeError(
            'Accounting grouping exceeds the maximum period count',
        );
    }

    const step = Math.ceil(count / limit);
    const periods: AccountingChartPeriod[] = [];
    for (let index = first; index <= last; index += step) {
        const start = Math.max(from, periodStart(index, grouping));
        const end = Math.min(
            to,
            periodStart(index + step, grouping) - MS_PER_DAY,
        );
        const clipped = { from: isoDate(start), to: isoDate(end) };
        periods.push({
            ...clipped,
            label:
                step > 1
                    ? `${clipped.from} to ${clipped.to}`
                    : periodLabel(start, clipped.from, grouping),
        });
    }
    return periods;
}

export function accountingGroupingOptions(
    range: AccountingDateRange,
): AccountingGrouping[] {
    return GROUPINGS.filter(
        ({ grouping }) =>
            grouping === AccountingGrouping.Year ||
            periodCount(range, grouping) <= maxPeriodCount(grouping),
    ).map(({ grouping }) => grouping);
}

export function defaultAccountingGrouping(
    range: AccountingDateRange,
): AccountingGrouping {
    return (
        GROUPINGS.find(
            ({ defaultLimit, grouping }) =>
                periodCount(range, grouping) <= defaultLimit,
        )?.grouping ?? AccountingGrouping.Year
    );
}

function isoDate(timestamp: number): string {
    return new Date(timestamp).toISOString().slice(0, ISO_DATE_LENGTH);
}

function maxPeriodCount(grouping: AccountingGrouping): number {
    return grouping === AccountingGrouping.Month
        ? MONTHLY_GROUPING_MAX_YEARS * MONTHS_PER_YEAR
        : MAX_ACCOUNTING_PERIODS;
}

function periodCount(
    range: AccountingDateRange,
    grouping: AccountingGrouping,
): number {
    return (
        periodIndex(Date.parse(range.to), grouping) -
        periodIndex(Date.parse(range.from), grouping) +
        1
    );
}

function periodIndex(timestamp: number, grouping: AccountingGrouping): number {
    if (grouping === AccountingGrouping.Day) return timestamp / MS_PER_DAY;
    if (grouping === AccountingGrouping.Week) {
        return Math.floor(
            (timestamp / MS_PER_DAY + DAYS_BEFORE_EPOCH_IN_ISO_WEEK) /
                DAYS_PER_WEEK,
        );
    }
    const date = new Date(timestamp);
    const month = date.getUTCFullYear() * MONTHS_PER_YEAR + date.getUTCMonth();
    return Math.floor(month / MONTHS_PER_PERIOD[grouping]);
}

function periodLabel(
    timestamp: number,
    date: string,
    grouping: AccountingGrouping,
): string {
    const year = date.slice(0, ISO_YEAR_LENGTH);
    switch (grouping) {
        case AccountingGrouping.Day:
        case AccountingGrouping.Week: {
            return `${String(new Date(timestamp).getUTCDate())} ${UTC_MONTH_LABEL.format(timestamp)} ${year}`;
        }
        case AccountingGrouping.Month: {
            return `${UTC_MONTH_LABEL.format(timestamp)} ${year}`;
        }
        case AccountingGrouping.Quarter: {
            const quarter =
                Math.floor(
                    new Date(timestamp).getUTCMonth() /
                        MONTHS_PER_PERIOD[grouping],
                ) + 1;
            return `Q${String(quarter)} ${year}`;
        }
        case AccountingGrouping.Year: {
            return year;
        }
    }
}

function periodStart(index: number, grouping: AccountingGrouping): number {
    if (grouping === AccountingGrouping.Day) return index * MS_PER_DAY;
    if (grouping === AccountingGrouping.Week) {
        return (
            (index * DAYS_PER_WEEK - DAYS_BEFORE_EPOCH_IN_ISO_WEEK) * MS_PER_DAY
        );
    }
    return new Date(0).setUTCFullYear(
        0,
        index * MONTHS_PER_PERIOD[grouping],
        1,
    );
}
