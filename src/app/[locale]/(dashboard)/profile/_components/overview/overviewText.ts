import { isSameDay, parseISO } from 'date-fns';

import { type TextContext } from '~/lib/i18n/Translator';

type OverviewText = TextContext<'profile.overview'>;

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
