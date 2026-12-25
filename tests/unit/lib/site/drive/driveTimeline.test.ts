import { describe, expect, it } from 'vitest';

import { DriveTimeline, TitlePresence } from '~/lib/site/drive/driveTimeline';

const STEPS = 2000;
const timeline = new DriveTimeline(4);
const moments = Array.from({ length: STEPS + 1 }, (_, step) =>
    timeline.at(step / STEPS),
);

describe('DriveTimeline', () => {
    it('only ever drives forward while the page scrolls down', () => {
        const road = moments.map(({ from, travel }) => from + travel);
        for (const [index, distance] of road.slice(1).entries())
            expect(distance).toBeGreaterThanOrEqual(road[index] ?? 0);
        expect(road[0]).toBe(0);
        expect(road.at(-1)).toBe(5);
    });

    it('moves without jumps in the road or the camera', () => {
        for (const [index, { from, travel, view }] of moments
            .slice(1)
            .entries()) {
            const before = moments[index];
            if (before === undefined) continue;
            expect(from + travel - before.from - before.travel).toBeLessThan(
                0.02,
            );
            expect(from + view - before.from - before.view).toBeLessThan(0.02);
        }
    });

    it.each([0, 1, 2, 3])('parks at stop %i with its text shown', (stop) => {
        const progress = timeline.progressAt(stop);
        const { from, travel } = timeline.at(progress);
        expect(from + travel).toBeCloseTo(stop + 2);
        expect(timeline.textAt(stop, progress)).toBe(1);
        expect(timeline.scrim(progress)).toBe(1);
    });

    it('never shows two project texts at once', () => {
        for (let step = 0; step <= STEPS; step++) {
            const shown = [0, 1, 2, 3].filter(
                (stop) => timeline.textAt(stop, step / STEPS) > 0,
            );
            expect(shown.length).toBeLessThanOrEqual(1);
        }
    });

    it('keeps the title clear until the first text arrives and holds the last text', () => {
        const title = 108 / 520;
        expect(timeline.scrim(title)).toBe(0);
        expect(timeline.textAt(0, title)).toBe(0);
        expect(timeline.textAt(3, 1)).toBe(1);
    });

    it('replays the title only after it has left the screen', () => {
        const seen = Array.from({ length: STEPS + 1 }, (_, step) =>
            timeline.titleAt(step / STEPS),
        );
        const stretches = seen.filter(
            (presence, step) => presence !== seen[step - 1],
        );
        expect(stretches).toEqual([
            TitlePresence.Away,
            TitlePresence.Near,
            TitlePresence.Readable,
            TitlePresence.Near,
            TitlePresence.Away,
        ]);
        expect(timeline.titleAt(108 / 520)).toBe(TitlePresence.Readable);
    });
});
