import {
    dayNumberOf,
    isWeekendDay,
} from '~/lib/prop-calculator/core/lib/isoDate';
import { type SessionReset } from '~/lib/prop-calculator/core/SessionReset';

const HOURS_PER_DAY = 24;
const MS_PER_HOUR = 3_600_000;

export class SessionClock {
    private readonly format: Intl.DateTimeFormat;

    private readonly hoursToMidnight: number;

    private readonly sessionByHour = new Map<number, number>();

    constructor(reset: SessionReset) {
        this.hoursToMidnight = (HOURS_PER_DAY - reset.hour) % HOURS_PER_DAY;
        this.format = new Intl.DateTimeFormat('en-CA', {
            day: '2-digit',
            hour: '2-digit',
            hourCycle: 'h23',
            month: '2-digit',
            timeZone: reset.timeZone,
            year: 'numeric',
        });
    }

    private resolveSession(time: number): number {
        const parts = new Map(
            this.format
                .formatToParts(time)
                .map(({ type, value }) => [type, value]),
        );
        const localDay = dayNumberOf(
            `${parts.get('year') ?? ''}-${parts.get('month') ?? ''}-${parts.get('day') ?? ''}`,
        );
        const isAfterReset =
            Number(parts.get('hour')) + this.hoursToMidnight >= HOURS_PER_DAY;
        let session = isAfterReset ? localDay + 1 : localDay;
        while (isWeekendDay(session)) session += 1;
        return session;
    }

    sessionOf(time: number): number {
        const hour = Math.floor(time / MS_PER_HOUR);
        const known = this.sessionByHour.get(hour);
        if (known !== undefined) return known;
        const session = this.resolveSession(time);
        this.sessionByHour.set(hour, session);
        return session;
    }
}
