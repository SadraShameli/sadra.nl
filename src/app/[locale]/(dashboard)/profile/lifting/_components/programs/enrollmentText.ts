import { parseISO } from 'date-fns';

import { type TextContext } from '~/lib/i18n/Translator';

import { type Enrollment } from './useEnrollment';

export function enrollmentText(
    { format, t }: TextContext<'lifting'>,
    {
        currentDay,
        currentWeek,
        startDate,
    }: Pick<Enrollment, 'currentDay' | 'currentWeek' | 'startDate'>,
    lengthWeeks: number,
): string {
    return t('programs.positionStarted', {
        date: format.date(parseISO(startDate)),
        day: currentDay,
        week: currentWeek,
        weeks: lengthWeeks,
    });
}
