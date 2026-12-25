import { parseISO } from 'date-fns';

import { type TextContext } from '~/lib/i18n/Translator';

import { type Enrollment } from './useEnrollment';

export function enrollmentFacts(
    { format, t }: TextContext<'lifting'>,
    {
        currentDay,
        currentWeek,
        startDate,
    }: Pick<Enrollment, 'currentDay' | 'currentWeek' | 'startDate'>,
    lengthWeeks: number,
): readonly string[] {
    return [
        t('programs.position', {
            day: currentDay,
            week: currentWeek,
            weeks: lengthWeeks,
        }),
        t('programs.startedOn', { date: format.date(parseISO(startDate)) }),
    ];
}
