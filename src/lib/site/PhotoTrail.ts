import { photoDrift } from './photoDrift';
import { type TurningScroll } from './TurningScroll';

const STEPS_PER_BEND = 24;

export interface TrailStop {
    readonly offset: number;
    readonly value: number;
}

export class PhotoTrail {
    private readonly length: number;
    private readonly start: number;
    private readonly stops: readonly number[];

    constructor(
        private readonly scroll: TurningScroll,
        private readonly viewWidth: number,
    ) {
        const [first, last] = scroll.bends;
        this.start = first.from;
        this.length = last.to - first.from;
        this.stops = inOrder([
            ...scroll.pinnedBetween,
            ...scroll.bends.flatMap(({ from, to }) =>
                Array.from(
                    { length: STEPS_PER_BEND + 1 },
                    (_, step) => from + ((to - from) * step) / STEPS_PER_BEND,
                ),
            ),
        ]);
    }

    private trail(
        valueAt: (scrolled: number) => number,
        stops = this.stops,
    ): TrailStop[] {
        return stops.map((scrolled) => ({
            offset: (scrolled - this.start) / this.length,
            value: valueAt(scrolled),
        }));
    }

    drift(center: number): TrailStop[] {
        const [arriving, leaving] = this.scroll.bends;
        const edges = [center - this.viewWidth, center]
            .map((shift) => this.scroll.scrolledAt(shift))
            .filter(
                (scrolled) => scrolled > arriving.to && scrolled < leaving.from,
            );
        return this.trail(
            (scrolled) =>
                photoDrift(
                    center - this.scroll.sideways(scrolled),
                    this.viewWidth,
                ),
            inOrder([...this.stops, ...edges]),
        );
    }

    settle(): TrailStop[] {
        return this.trail((scrolled) => this.scroll.settle(scrolled));
    }

    sideways(): TrailStop[] {
        return this.trail((scrolled) => this.scroll.sideways(scrolled));
    }
}

function inOrder(positions: readonly number[]): number[] {
    return positions.toSorted((one, other) => one - other);
}
