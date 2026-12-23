import { isSameDay, parseISO } from 'date-fns';

import {
    formatDisplayDayMonth,
    formatDisplayTime,
    formatDisplayWeekdayDate,
} from '~/lib/format';

const SHORT_WEEKDAY_LENGTH = 3;
const MORNING_HOUR = 5;
const AFTERNOON_HOUR = 12;
const EVENING_HOUR = 18;

export function dayTabLabel(day: Date): string {
    const [weekday = '', date = ''] = formatDisplayWeekdayDate(day).split(
        ' ',
        2,
    );
    return `${weekday.slice(0, SHORT_WEEKDAY_LENGTH)} ${date}`;
}

export function firstNameOf(name: string): string {
    return name.trim().split(/\s+/u, 1)[0] ?? '';
}

export function greetingAt(now: Date): string {
    const hour = now.getHours();
    if (hour < MORNING_HOUR || hour >= EVENING_HOUR) return 'Good evening';
    return hour < AFTERNOON_HOUR ? 'Good morning' : 'Good afternoon';
}

export function prepDayLabel(date: string, now: Date): string {
    const day = parseISO(date);
    return isSameDay(day, now) ? 'today' : `for ${formatDisplayDayMonth(day)}`;
}

export function relativeDayLabel(at: Date | string, now: Date): string {
    const day = typeof at === 'string' ? parseISO(at) : at;
    return isSameDay(day, now) ? 'Today' : formatDisplayDayMonth(day);
}

export function timeSpanLabel(startedAt: Date, endedAt: Date | null): string {
    return endedAt === null
        ? `${formatDisplayTime(startedAt)}, not finished`
        : `${formatDisplayTime(startedAt)} to ${formatDisplayTime(endedAt)}`;
}
