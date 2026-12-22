import { describe, expect, it } from 'vitest';

import {
    damp,
    EmptyMotionTrackError,
    MotionTrack,
} from '~/lib/site/stage/MotionTrack';

const CHANNELS = ['turn'] as const;

describe('MotionTrack', () => {
    const track = new MotionTrack(CHANNELS, [
        { at: 0.6, turn: 10 },
        { at: 0.2, turn: 2 },
    ]);

    it('holds the first and last pose outside the keyframes', () => {
        expect(track.sample(0).turn).toBe(2);
        expect(track.sample(1).turn).toBe(10);
    });

    it('passes through the middle halfway between two keyframes', () => {
        expect(track.sample(0.4).turn).toBeCloseTo(6);
    });

    it('never moves backwards between two rising keyframes', () => {
        const samples = Array.from(
            { length: 50 },
            (_, index) => track.sample(index / 49).turn,
        );
        expect(samples).toEqual(
            samples.toSorted((left, right) => left - right),
        );
    });

    it('rejects a track without keyframes', () => {
        expect(() => new MotionTrack(CHANNELS, [])).toThrow(
            EmptyMotionTrackError,
        );
    });
});

describe('damp', () => {
    it('reaches the same value at any frame rate', () => {
        const once = damp(0, 1, 7, 0.1);
        const twice = damp(damp(0, 1, 7, 0.05), 1, 7, 0.05);
        expect(twice).toBeCloseTo(once);
    });
});
