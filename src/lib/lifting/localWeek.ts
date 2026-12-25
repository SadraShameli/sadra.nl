import { startOfWeek } from 'date-fns';

import { type WeekStart } from '~/lib/lifting/types';

export function calendarWeekStart(weekStart: undefined | WeekStart): 0 | 1 {
    return weekStart === 'sun' ? 0 : 1;
}

export function startOfLocalWeek(date: Date, weekStart: WeekStart): Date {
    return startOfWeek(date, { weekStartsOn: calendarWeekStart(weekStart) });
}
