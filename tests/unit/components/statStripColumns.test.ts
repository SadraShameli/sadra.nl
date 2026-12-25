import { describe, expect, it } from 'vitest';

import { statStripColumns, StatStripTier } from '~/components/statStripColumns';

const COUNTS = Array.from({ length: 16 }, (_, index) => index + 1);

describe('the columns of a figure row', () => {
    it.each(COUNTS)(
        'never leaves one of %i figures alone on a row',
        (count) => {
            const tiers = Object.values(statStripColumns(count));
            for (const columns of tiers) {
                expect(columns).toBeGreaterThan(0);
                if (columns > 1) expect(count % columns).not.toBe(1);
            }
        },
    );

    it('divides evenly where it can', () => {
        expect(statStripColumns(6)[StatStripTier.Wide]).toBe(6);
        expect(statStripColumns(6)[StatStripTier.Card]).toBe(3);
        expect(statStripColumns(8)[StatStripTier.Wide]).toBe(4);
        expect(statStripColumns(8)[StatStripTier.Card]).toBe(2);
        expect(statStripColumns(9)[StatStripTier.Page]).toBe(3);
    });

    it('keeps to the most columns that are asked for', () => {
        const columns = statStripColumns(6, false, 3);
        expect(columns[StatStripTier.Wide]).toBe(3);
        expect(columns[StatStripTier.Page]).toBe(3);
        expect(columns[StatStripTier.Phone]).toBe(2);
    });

    it('fills most of the last row where it cannot divide evenly', () => {
        expect(statStripColumns(7)[StatStripTier.Wide]).toBe(4);
        expect(statStripColumns(5)[StatStripTier.Page]).toBe(3);
    });

    it('lists an odd number of figures below each other on the phone, and keeps three in one row', () => {
        expect(statStripColumns(5)[StatStripTier.Phone]).toBe(1);
        expect(statStripColumns(4)[StatStripTier.Phone]).toBe(2);
        expect(statStripColumns(3)[StatStripTier.Phone]).toBe(3);
        expect(statStripColumns(3, true)[StatStripTier.Phone]).toBe(1);
        expect(statStripColumns(3, true)[StatStripTier.Card]).toBe(3);
    });
});
