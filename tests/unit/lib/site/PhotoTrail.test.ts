import { describe, expect, it } from 'vitest';

import { photoDrift } from '~/lib/site/photoDrift';
import { PhotoTrail, type TrailStop } from '~/lib/site/PhotoTrail';
import { TurningScroll } from '~/lib/site/TurningScroll';

const DISTANCE = 3000;
const VIEW_WIDTH = 428;
const VIEW_HEIGHT = 821;

const scroll = new TurningScroll(DISTANCE, VIEW_WIDTH, VIEW_HEIGHT);
const trail = new PhotoTrail(scroll, VIEW_WIDTH);
const [arriving, leaving] = scroll.bends;

function valueAt(stops: readonly TrailStop[], scrolled: number): number {
    const offset = (scrolled - arriving.from) / (leaving.to - arriving.from);
    const next = stops.findIndex((stop) => stop.offset >= offset);
    const [before, after] = [stops[Math.max(0, next - 1)], stops[next]];
    if (before === undefined || after === undefined) return NaN;
    const gap = after.offset - before.offset;
    const share = gap === 0 ? 1 : (offset - before.offset) / gap;
    return before.value + (after.value - before.value) * share;
}

const POSITIONS = Array.from(
    { length: 400 },
    (_, step) =>
        arriving.from + ((leaving.to - arriving.from) * (step + 0.5)) / 400,
);

function largestError(
    stops: readonly TrailStop[],
    exact: (scrolled: number) => number,
): number {
    return Math.max(
        ...POSITIONS.map((scrolled) =>
            Math.abs(valueAt(stops, scrolled) - exact(scrolled)),
        ),
    );
}

describe('PhotoTrail', () => {
    it('follows the row and the rounded corners within a third of a pixel', () => {
        expect(
            largestError(trail.sideways(), (at) => scroll.sideways(at)),
        ).toBeLessThan(0.34);
        expect(
            largestError(trail.settle(), (at) => scroll.settle(at)),
        ).toBeLessThan(0.34);
    });

    it.each([200, 1500, 3200])(
        'follows the drift of a photo at %i pixels',
        (center) => {
            expect(
                largestError(trail.drift(center), (at) =>
                    photoDrift(center - scroll.sideways(at), VIEW_WIDTH),
                ),
            ).toBeLessThan(0.05);
        },
    );

    it('runs from the start to the end in order', () => {
        const offsets = trail.drift(1500).map(({ offset }) => offset);
        expect(offsets.at(0)).toBe(0);
        expect(offsets.at(-1)).toBe(1);
        expect(offsets).toEqual(offsets.toSorted((one, other) => one - other));
    });
});
