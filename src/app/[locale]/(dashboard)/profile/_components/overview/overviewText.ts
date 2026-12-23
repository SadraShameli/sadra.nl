import { isSameDay, parseISO } from 'date-fns';

import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type MessageKey, type TextContext } from '~/lib/i18n/Translator';

const MORNING_HOUR = 5;
const AFTERNOON_HOUR = 12;
const EVENING_HOUR = 18;

type OverviewText = TextContext<'profile.overview'>;

export function dayTabLabel(format: LocaleFormat, day: Date): string {
    return `${format.weekday(day.getDay())} ${day.getDate()}`;
}

export function firstNameOf(name: string): string {
    return name.trim().split(/\s+/u, 1)[0] ?? '';
}

export function greetingAt(
    now: Date,
): MessageKey<'profile.overview.greetings'> {
    const hour = now.getHours();
    if (hour < MORNING_HOUR || hour >= EVENING_HOUR) return 'evening';
    return hour < AFTERNOON_HOUR ? 'morning' : 'afternoon';
}

export function prepProgressText(
    { format, t }: OverviewText,
    {
        date,
        done,
        now,
        total,
    }: {
        readonly date: string;
        readonly done: number;
        readonly now: Date;
        readonly total: number;
    },
): string {
    const day = parseISO(date);
    const values = { done: String(done), total: String(total) };
    return isSameDay(day, now)
        ? t('prep.progressToday', values)
        : t('prep.progressOn', { ...values, date: format.dayMonth(day) });
}

export function relativeDayLabel(
    { format, t }: OverviewText,
    at: Date | string,
    now: Date,
): string {
    const day = typeof at === 'string' ? parseISO(at) : at;
    return isSameDay(day, now) ? t('today') : format.dayMonth(day);
}

export function timeSpanLabel(
    { format, t }: OverviewText,
    startedAt: Date,
    endedAt: Date | null,
): string {
    const start = format.time(startedAt);
    return endedAt === null
        ? t('week.openSpan', { start })
        : t('week.span', { end: format.time(endedAt), start });
}
