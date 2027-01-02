import {
    addIsoDays,
    dayNumberOf,
    DAYS_PER_WEEK,
    isoDateOfDay,
    isoDaysBetween,
    UtcWeekday,
    utcWeekdayOfDay,
} from '~/lib/prop-accounts/core';
import {
    lastSessionOnOrBefore,
    type MarketClosures,
    sessionsInRange,
} from '~/lib/prop-calculator';
import {
    isSnapshotStale,
    ReviewWeekday,
    type SizingStage,
} from '~/lib/prop-calculator/advisor';

import { AlertDisclosure } from './AccountAlert';

export interface SessionDate {
    readonly date: string;
    readonly disclosure: AlertDisclosure.NoHolidayCalendar;
}

function weekdayIndex(weekday: ReviewWeekday): UtcWeekday {
    switch (weekday) {
        case ReviewWeekday.Friday: {
            return UtcWeekday.Friday;
        }
        case ReviewWeekday.Monday: {
            return UtcWeekday.Monday;
        }
        case ReviewWeekday.Saturday: {
            return UtcWeekday.Saturday;
        }
        case ReviewWeekday.Sunday: {
            return UtcWeekday.Sunday;
        }
        case ReviewWeekday.Thursday: {
            return UtcWeekday.Thursday;
        }
        case ReviewWeekday.Tuesday: {
            return UtcWeekday.Tuesday;
        }
        case ReviewWeekday.Wednesday: {
            return UtcWeekday.Wednesday;
        }
    }
}

export const TradingSessionCalendar = {
    addDays: addIsoDays,
    daysBetween: isoDaysBetween,
    disclosure: AlertDisclosure.NoHolidayCalendar,
    isStale: (
        stage: SizingStage,
        asOf: string,
        today: string,
        fundedStaleDays: number,
    ): boolean => isSnapshotStale(stage, asOf, today, fundedStaleDays),
    lastSessionBefore: (
        today: string,
        closures?: MarketClosures,
    ): SessionDate => ({
        date: isoDateOfDay(
            lastSessionOnOrBefore(dayNumberOf(today) - 1, closures),
        ),
        disclosure: AlertDisclosure.NoHolidayCalendar,
    }),
    latestWeekdayOnOrBefore: (
        today: string,
        weekday: ReviewWeekday,
    ): string => {
        const day = dayNumberOf(today);
        const back =
            (utcWeekdayOfDay(day) - weekdayIndex(weekday) + DAYS_PER_WEEK) %
            DAYS_PER_WEEK;
        return isoDateOfDay(day - back);
    },
    requireDate: (date: string): string => isoDateOfDay(dayNumberOf(date)),
    sessionsBetween: (
        from: string,
        to: string,
        closures?: MarketClosures,
    ): number => sessionsInRange(dayNumberOf(from), dayNumberOf(to), closures),
};
