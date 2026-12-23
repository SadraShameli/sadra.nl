import { mulberry32, type Rng } from '~/lib/prop-calculator/rng';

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
