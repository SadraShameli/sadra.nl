import { programScheduleSchema } from '~/lib/lifting/schemas';
import {
    type ProgramDay,
    type ProgramSchedule,
    type ProgramWeek,
} from '~/lib/lifting/types';

const STORED_WEEK_NUMBER = /^Week \d+$/u;

export function isEveryWeekTheSame({ weeks }: ProgramSchedule): boolean {
    const [first] = weeks;
    if (first === undefined || weeks.length === 1) return false;
    const days = JSON.stringify(first.days);
    return weeks.every(
        (week) => hasDefaultName(week) && JSON.stringify(week.days) === days,
    );
}

export function isLightWeek(
    days: readonly Pick<ProgramDay, 'isDeload'>[],
): boolean {
    return days.length > 0 && days.every(({ isDeload }) => isDeload === true);
}

export function readSchedule(stored: unknown): null | ProgramSchedule {
    return programScheduleSchema.safeParse(stored).data ?? null;
}

function hasDefaultName({ name }: ProgramWeek): boolean {
    return name === undefined || STORED_WEEK_NUMBER.test(name);
}
