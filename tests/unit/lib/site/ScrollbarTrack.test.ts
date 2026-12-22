import { describe, expect, it } from 'vitest';

import { ScrollbarTrack } from '~/lib/site/ScrollbarTrack';

describe('ScrollbarTrack', () => {
    it('gives the thumb the share of the page that is in view', () => {
        expect(new ScrollbarTrack(800, 900, 3600).thumb).toBe(200);
    });

    it('keeps the thumb large enough to grab on a very long page', () => {
        expect(new ScrollbarTrack(800, 900, 90_000).thumb).toBe(40);
    });

    it('puts the thumb at the ends of the track at the ends of the page', () => {
        const track = new ScrollbarTrack(800, 900, 3600);
        expect(track.offsetAt(0)).toBe(0);
        expect(track.offsetAt(track.limit)).toBe(600);
    });

    it('scrolls back to where the thumb came from', () => {
        const track = new ScrollbarTrack(800, 900, 3600);
        expect(track.scrollAt(track.offsetAt(1234))).toBeCloseTo(1234);
    });

    it('stays within the page when the pointer leaves the track', () => {
        const track = new ScrollbarTrack(800, 900, 3600);
        expect(track.scrollAt(-50)).toBe(0);
        expect(track.scrollAt(5000)).toBe(2700);
    });

    it('is not needed when the whole page fits', () => {
        const track = new ScrollbarTrack(896, 900, 900);
        expect(track.isNeeded).toBe(false);
        expect(track.offsetAt(0)).toBe(0);
        expect(track.scrollAt(100)).toBe(0);
    });
});
