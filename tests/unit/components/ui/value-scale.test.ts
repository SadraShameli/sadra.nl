import { describe, expect, it } from 'vitest';

import { currencyTicks, percentTicks } from '~/components/ui/chart/tick-text';
import {
    alignedValueScales,
    niceStep,
    numberAxisOf,
    valueScaleOf,
} from '~/components/ui/chart/value-scale';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

const FORMAT = localeFormat(Locale.English);

function gapsOf(ticks: readonly number[]): Set<number> {
    return new Set(
        ticks
            .slice(1)
            .map((tick, index) =>
                Number((tick - (ticks[index] ?? 0)).toFixed(9)),
            ),
    );
}

describe('valueScaleOf', () => {
    it.each([
        { hasZero: true, values: [197_339.42, -65_324.57] },
        { hasZero: true, values: [0.59, 0.12] },
        { hasZero: true, values: [0, -263] },
        { hasZero: false, values: [80.3, 82.5] },
        { hasZero: false, values: [51_127, 53_402] },
    ])('puts even round steps around $values', ({ hasZero, values }) => {
        const { domain, ticks } = valueScaleOf(values, { hasZero });
        expect(gapsOf(ticks).size).toBe(1);
        expect(domain).toEqual([ticks[0], ticks.at(-1)]);
        expect(domain[0]).toBeLessThanOrEqual(Math.min(...values));
        expect(domain[1]).toBeGreaterThanOrEqual(Math.max(...values));
        expect(ticks.length).toBeLessThanOrEqual(6);
        if (hasZero) expect(ticks).toContain(0);
    });

    it('leaves no empty step below zero for a small loss', () => {
        const { domain, ticks } = valueScaleOf([75_000, -3000], {
            hasZero: true,
        });
        expect(ticks[0]).toBe(0);
        expect(domain[0]).toBeLessThan(-3000);
        expect(domain[0]).toBeGreaterThan(-5000);
    });

    it('steps by the profit when the loss is only small', () => {
        expect(
            valueScaleOf([197_339.42, -5324.57], { hasZero: true }).ticks,
        ).toEqual([0, 50_000, 100_000, 150_000, 200_000]);
    });

    it('reads as 80, 81, 82, 83 for body weights', () => {
        expect(valueScaleOf([80.3, 82.5]).ticks).toEqual([80, 81, 82, 83]);
    });

    it('counts in whole numbers when a part of one does not exist', () => {
        expect(valueScaleOf([1, 2], { hasZero: true, isWhole: true })).toEqual({
            domain: [0, 2],
            fractionDigits: 0,
            ticks: [0, 1, 2],
        });
    });

    it('still has a scale without values and with a single one', () => {
        expect(valueScaleOf([], { hasZero: true }).domain).toEqual([0, 1]);
        const { domain } = valueScaleOf([50_000]);
        expect(domain[0]).toBeLessThan(50_000);
        expect(domain[1]).toBeGreaterThan(50_000);
    });

    it('never skips a value the step would round away', () => {
        expect(niceStep(0.0301)).toEqual({ fractionDigits: 2, size: 0.05 });
        expect(niceStep(0.021)).toEqual({ fractionDigits: 3, size: 0.025 });
    });
});

describe('alignedValueScales', () => {
    it('gives amounts and shares the same lines with zero at the same height', () => {
        const [euros, share] = alignedValueScales(
            [130_000, -5000, null],
            [1.4, null, 0.3],
        );
        expect(euros.ticks).toHaveLength(share.ticks.length);
        expect(euros.ticks.indexOf(0)).toBe(share.ticks.indexOf(0));
        expect(euros.domain[1]).toBeGreaterThanOrEqual(130_000);
        expect(share.domain[1]).toBeGreaterThanOrEqual(1.4);
    });
});

describe('numberAxisOf', () => {
    it('spans the data and only numbers round places inside it', () => {
        const { domain, ticks } = numberAxisOf([0.2, 12], {
            isWhole: true,
            maxSteps: 6,
        });
        expect(domain).toEqual([0.2, 12]);
        expect(ticks).toEqual([2, 4, 6, 8, 10, 12]);
    });
});

describe('the words beside a scale', () => {
    it('writes every number of one scale in the same way', () => {
        const thousands = valueScaleOf([51_000, 105_000]);
        expect(thousands.ticks.map(currencyTicks(FORMAT, thousands))).toEqual(
            thousands.ticks.map((tick) => `$${String(tick / 1000)}K`),
        );
        const small = valueScaleOf([1100, 1600]);
        expect(
            small.ticks.map(currencyTicks(FORMAT, small)).join(' '),
        ).not.toContain('K');
        const share = valueScaleOf([0.03], { hasZero: true });
        expect(share.ticks.map(percentTicks(FORMAT, share))).toEqual([
            '0%',
            '1%',
            '2%',
            '3%',
        ]);
    });
});
