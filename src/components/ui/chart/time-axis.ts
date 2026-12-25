import {
    differenceInCalendarMonths,
    isSameDay,
    parseISO,
    startOfDay,
    startOfHour,
    startOfMinute,
} from 'date-fns';

import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

export interface TimeAxis {
    readonly domain: readonly [number, number];
    readonly format: (ms: number) => string;
    readonly ticks: readonly number[];
}

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const SHORTEST_HOUR_SPAN_MS = 6 * HOUR_MS;
const SHORTEST_DAY_SPAN_MS = 3 * DAY_MS;
const LONGEST_DAY_SPAN_MONTHS = 11;
const NEARBY_PARTS = 6;

export function dayTime(isoDate: string): number {
    return parseISO(isoDate).getTime();
}

export function timeAxisOf(
    format: LocaleFormat,
    times: readonly number[],
): null | TimeAxis {
    const [first] = times;
    if (first === undefined) return null;
    let start = first;
    let end = first;
    for (const time of times) {
        start = Math.min(start, time);
        end = Math.max(end, time);
    }
    if (start === end) {
        return {
            domain: [start - DAY_MS, end + DAY_MS],
            format: (ms) => format.dayMonth(new Date(ms)),
            ticks: [start],
        };
    }
    const middle =
        end - start < SHORTEST_DAY_SPAN_MS
            ? middleOf(start, end)
            : nearestOf(times, middleOf(start, end), end - start);
    const labelOf = labelFormatOf(format, start, middle, end);
    return {
        domain: [start, end],
        format: (ms) => labelOf(new Date(ms)),
        ticks: [start, middle, end].filter(
            (tick, index, ticks) =>
                index === 0 ||
                labelOf(new Date(tick)) !==
                    labelOf(new Date(ticks[index - 1] ?? tick)),
        ),
    };
}

function areDays(...times: readonly number[]): boolean {
    return times.every((time) => startOfDay(time).getTime() === time);
}

function labelFormatOf(
    { dayMonth, dayMonthTime, month, time }: LocaleFormat,
    start: number,
    middle: number,
    end: number,
): (date: Date) => string {
    if (isSameDay(start, end)) return time;
    if (end - start < SHORTEST_DAY_SPAN_MS && !areDays(start, end)) {
        return (date) =>
            date.getTime() === middle ? time(date) : dayMonthTime(date);
    }
    return differenceInCalendarMonths(end, start) > LONGEST_DAY_SPAN_MONTHS
        ? month
        : dayMonth;
}

function middleOf(start: number, end: number): number {
    const middle = (start + end) / 2;
    if (end - start < SHORTEST_HOUR_SPAN_MS)
        return startOfMinute(middle).getTime();
    return end - start < SHORTEST_DAY_SPAN_MS && !areDays(start, end)
        ? startOfHour(middle + HOUR_MS / 2).getTime()
        : startOfDay(middle + DAY_MS / 2).getTime();
}

function nearestOf(
    times: readonly number[],
    middle: number,
    span: number,
): number {
    const [nearest = middle] = times.toSorted(
        (first, second) => Math.abs(first - middle) - Math.abs(second - middle),
    );
    return Math.abs(nearest - middle) <= span / NEARBY_PARTS ? nearest : middle;
}
