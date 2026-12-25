import { describe, expect, it } from 'vitest';

import { roundBins } from '~/components/ui/chart/round-bins';

describe('roundBins', () => {
    it('groups payouts in round, joined steps and loses none', () => {
        const values = [2100, 2600, 9200, 500, 9499.99];
        const bins = roundBins(values);
        expect(bins.reduce((sum, { count }) => sum + count, 0)).toBe(5);
        for (const [index, { from, to }] of bins.entries()) {
            expect(from % 500).toBe(0);
            expect(to - from).toBe(500);
            if (index > 0) expect(from).toBe(bins[index - 1]?.to);
        }
    });

    it('gives every whole day its own bar, also a day without a trial', () => {
        expect(roundBins([6, 7, 7, 9], { isWhole: true })).toEqual([
            { count: 1, from: 6, to: 7 },
            { count: 2, from: 7, to: 8 },
            { count: 0, from: 8, to: 9 },
            { count: 1, from: 9, to: 10 },
        ]);
    });

    it('puts a value on an edge in the bar that starts there', () => {
        const bins = roundBins([0.1, 0.2, 0.3], { maxBins: 3 });
        expect(bins.map(({ count }) => count)).toEqual([1, 1, 1]);
    });

    it('makes room for the lines drawn in the chart', () => {
        const bins = roundBins([48_000, 49_000], { including: [50_000] });
        expect(bins.at(-1)?.to).toBeGreaterThan(50_000);
    });

    it('draws one bar for one value and none without values', () => {
        expect(roundBins([5, 5, 5], { isWhole: true })).toEqual([
            { count: 3, from: 5, to: 6 },
        ]);
        expect(roundBins([])).toEqual([]);
    });
});
