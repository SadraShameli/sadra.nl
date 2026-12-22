import { describe, expect, it } from 'vitest';

import { photoDrift } from '~/lib/site/photoDrift';

const VIEW = 1000;
const SPARE_PERCENT_PER_SIDE = 10;

describe('photoDrift', () => {
    it('leaves the photo in the middle of the screen where it is', () => {
        expect(photoDrift(VIEW / 2, VIEW)).toBeCloseTo(0);
    });

    it('moves photos against the direction of the row', () => {
        expect(photoDrift(VIEW, VIEW)).toBeCloseTo(-10);
        expect(photoDrift(0, VIEW)).toBeCloseTo(10);
    });

    it('never moves a photo further than the spare width of its frame', () => {
        for (const center of [-4000, -200, 1300, 9000])
            expect(Math.abs(photoDrift(center, VIEW))).toBeLessThanOrEqual(
                SPARE_PERCENT_PER_SIDE,
            );
    });
});
