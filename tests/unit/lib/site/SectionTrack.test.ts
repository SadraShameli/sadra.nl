import { describe, expect, it } from 'vitest';

import { SectionTrack } from '~/lib/site/SectionTrack';

describe('SectionTrack', () => {
    const track = new SectionTrack([0, 1000, 3000], 4000);

    it('knows which section the page is in', () => {
        expect(track.currentAt(0)).toBe(0);
        expect(track.currentAt(1000)).toBe(1);
        expect(track.currentAt(2900)).toBe(1);
        expect(track.currentAt(4000)).toBe(2);
    });

    it('counts a landing just short of a section as that section', () => {
        expect(track.currentAt(2980)).toBe(2);
    });

    it('fills each section from its start to the next one', () => {
        expect(track.shareOf(0, 2000)).toBe(1);
        expect(track.shareOf(1, 2000)).toBe(0.5);
        expect(track.shareOf(2, 2000)).toBe(0);
    });

    it('finds the scroll position back from a share of a section', () => {
        expect(track.scrollAt(1, 0.5)).toBe(2000);
        expect(track.scrollAt(2, 7)).toBe(4000);
        expect(track.scrollAt(0, -1)).toBe(0);
    });

    it('keeps sections in order when one starts past the end of the page', () => {
        const short = new SectionTrack([0, 900, 5000], 1000);
        expect(short.scrollAt(2, 0)).toBe(1000);
        expect(short.shareOf(2, 1000)).toBe(1);
        expect(short.currentAt(1000)).toBe(2);
    });
});
