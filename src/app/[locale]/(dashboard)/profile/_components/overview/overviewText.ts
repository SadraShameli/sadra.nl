import { isSameDay, parseISO } from 'date-fns';

import { type TextContext } from '~/lib/i18n/Translator';

type OverviewText = TextContext<'profile.overview'>;

export function relativeDayLabel(
    { format, t }: OverviewText,
    at: Date | string,
    now: Date,
): string {
    const day = typeof at === 'string' ? parseISO(at) : at;
    return isSameDay(day, now) ? t('today') : format.dayMonth(day);
}
