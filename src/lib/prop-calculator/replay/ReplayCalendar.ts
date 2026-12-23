import { deriveSubSeed, mulberry32, type Rng } from '~/lib/prop-calculator/rng';

export interface ReplayCalendarKey {
    readonly blockDays: number;
    readonly historyDays: number;
    readonly seed: number;
    readonly trial: number;
}

const CALENDAR_SEED_OFFSET = 611_953;

export class ReplayCalendar {
    private readonly rng: Rng;

    private readonly sourceDays: number[] = [];

    constructor(
        private readonly historyDays: number,
        private readonly blockDays: number,
        seed: number,
    ) {
        this.rng = mulberry32(seed);
    }

    sourceDayAt(day: number): number {
        while (this.sourceDays.length <= day) {
            const start = Math.floor(this.rng() * this.historyDays);
            for (let offset = 0; offset < this.blockDays; offset++) {
                this.sourceDays.push((start + offset) % this.historyDays);
            }
        }
        const sourceDay = this.sourceDays[day];
        if (sourceDay === undefined) {
            throw new RangeError(`ReplayCalendar has no day ${day}`);
        }
        return sourceDay;
    }
}

export class ReplayCalendars {
    private readonly known = new Map<string, ReplayCalendar>();

    get(key: ReplayCalendarKey): ReplayCalendar {
        const { blockDays, historyDays, seed, trial } = key;
        const name = `${historyDays}:${blockDays}:${seed}:${trial}`;
        const known = this.known.get(name);
        if (known !== undefined) return known;
        const calendar = new ReplayCalendar(
            historyDays,
            blockDays,
            deriveSubSeed(seed + CALENDAR_SEED_OFFSET, trial, 0),
        );
        this.known.set(name, calendar);
        return calendar;
    }
}
