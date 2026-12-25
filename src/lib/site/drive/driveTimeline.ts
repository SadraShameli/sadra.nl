import { clampUnit, easeInOut } from '~/lib/site/stage/MotionTrack';

const LINGER = 0.8;
const FULL_TURN = Math.PI * 2;
const SCREEN = 100;
const TITLE_AT = 8;
const SETTLE = 14;
const TEXT_ENTERS = [-26, -10] as const;
const TEXT_LEAVES = [38, 56] as const;
const SCRIM_ENTERS = [12, 44] as const;
const TITLE_IN_SIGHT = [-48, 44] as const;
const TITLE_READABLE = [-16, 34] as const;

export enum TitlePresence {
    Away = 'away',
    Near = 'near',
    Readable = 'readable',
}

export const INTRO_HEIGHT = 80;
export const STOP_HEIGHT = 100;
export const LAST_STOP_HEIGHT = 140;

export interface DriveMoment {
    readonly from: number;
    readonly travel: number;
    readonly view: number;
}

export class DriveTimeline {
    private readonly beats: readonly number[];
    private readonly height: number;

    constructor(readonly stops: number) {
        this.height =
            INTRO_HEIGHT + (stops - 1) * STOP_HEIGHT + LAST_STOP_HEIGHT;
        this.beats = [
            -SCREEN,
            TITLE_AT,
            ...Array.from(
                { length: stops },
                (_, stop) => INTRO_HEIGHT + stop * STOP_HEIGHT + SETTLE,
            ),
        ];
    }

    private scrolledAt(progress: number): number {
        return clampUnit(progress) * this.height - SCREEN;
    }

    at(progress: number): DriveMoment {
        const scrolled = this.scrolledAt(progress);
        const last = this.beats.length - 1;
        const next = this.beats.findIndex((beat) => beat > scrolled);
        const from = next === -1 ? last - 1 : Math.max(0, next - 1);
        const start = this.beats[from] ?? 0;
        const end = this.beats[from + 1] ?? start + 1;
        const share = clampUnit((scrolled - start) / (end - start));
        return {
            from,
            travel: share - (LINGER * Math.sin(share * FULL_TURN)) / FULL_TURN,
            view: easeInOut(share),
        };
    }

    progressAt(stop: number): number {
        const beat = this.beats[stop + 2] ?? 0;
        return (beat + SCREEN) / this.height;
    }

    scrim(progress: number): number {
        return shareOf(this.scrolledAt(progress), SCRIM_ENTERS);
    }

    titleAt(progress: number): TitlePresence {
        const scrolled = this.scrolledAt(progress);
        if (isWithin(scrolled, TITLE_READABLE)) return TitlePresence.Readable;
        return isWithin(scrolled, TITLE_IN_SIGHT)
            ? TitlePresence.Near
            : TitlePresence.Away;
    }

    textAt(stop: number, progress: number): number {
        const scrolled =
            this.scrolledAt(progress) - INTRO_HEIGHT - stop * STOP_HEIGHT;
        const isLast = stop === this.stops - 1;
        return Math.min(
            shareOf(scrolled, TEXT_ENTERS),
            isLast ? 1 : 1 - shareOf(scrolled, TEXT_LEAVES),
        );
    }
}

function isWithin(
    value: number,
    [start, end]: readonly [number, number],
): boolean {
    return value >= start && value <= end;
}

function shareOf(
    value: number,
    [start, end]: readonly [number, number],
): number {
    return clampUnit((value - start) / (end - start));
}
