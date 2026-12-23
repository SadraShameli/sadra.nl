import { isSameDay, startOfDay } from 'date-fns';

const LANE_START_HOUR = 6;
const LANE_END_HOUR = 24;
const LANE_HOURS = LANE_END_HOUR - LANE_START_HOUR;
const TICK_HOURS = 3;
const MINUTES_PER_HOUR = 60;
const FULL_LANE = 100;
const MIN_BAND_WIDTH = 2;
const OPEN_BAND_WIDTH = 14;
const LABEL_ROOM = 40;

export enum BandLabelSide {
    After = 'after',
    Before = 'before',
    Inside = 'inside',
}

export interface LaneBand {
    readonly labelSide: BandLabelSide;
    readonly start: number;
    readonly width: number;
}

export interface LaneTick {
    readonly hour: number;
    readonly position: number;
}

export const LANE_TICKS: readonly LaneTick[] = Array.from(
    { length: LANE_HOURS / TICK_HOURS + 1 },
    (_, index) => {
        const hour = LANE_START_HOUR + index * TICK_HOURS;
        return { hour, position: positionOfHour(hour) };
    },
);

export function laneBand(startedAt: Date, endedAt: Date | null): LaneBand {
    const from = lanePosition(startedAt, startedAt);
    const to =
        endedAt === null
            ? Math.min(from + OPEN_BAND_WIDTH, FULL_LANE)
            : lanePosition(endedAt, startedAt);
    const width = Math.max(to - from, MIN_BAND_WIDTH);
    const start = Math.min(from, FULL_LANE - width);
    return { labelSide: labelSideOf(start, width), start, width };
}

export function lanePosition(at: Date, day: Date): number {
    if (at < startOfDay(day)) return 0;
    return isSameDay(at, day)
        ? positionOfHour(at.getHours() + at.getMinutes() / MINUTES_PER_HOUR)
        : FULL_LANE;
}

function labelSideOf(start: number, width: number): BandLabelSide {
    const roomAfter = FULL_LANE - start - width;
    if (Math.max(start, roomAfter) < LABEL_ROOM) return BandLabelSide.Inside;
    return roomAfter >= start ? BandLabelSide.After : BandLabelSide.Before;
}

function positionOfHour(hour: number): number {
    const position = ((hour - LANE_START_HOUR) / LANE_HOURS) * FULL_LANE;
    return Math.min(Math.max(position, 0), FULL_LANE);
}
