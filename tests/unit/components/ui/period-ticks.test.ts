import { expect, it } from 'vitest';

import { periodTicksOf } from '~/components/ui/chart/chart-axes';

const MONTHS = Array.from(
    { length: 14 },
    (_, index) => `Month ${String(index + 1).padStart(2, '0')}`,
);

it('names the first, the middle and the last period on a narrow chart', () => {
    expect(periodTicksOf(MONTHS, 205)).toEqual([
        'Month 01',
        'Month 08',
        'Month 14',
    ]);
});

it('names both ends when three names do not fit', () => {
    expect(periodTicksOf(MONTHS, 140)).toEqual(['Month 01', 'Month 14']);
});

it('keeps even steps on a wide chart and every name when all fit', () => {
    expect(periodTicksOf(MONTHS, 816)).toHaveLength(7);
    expect(periodTicksOf(MONTHS, 2000)).toEqual(MONTHS);
    expect(periodTicksOf(['Only'], 100)).toEqual(['Only']);
});

it('leaves room beside the first name, which is moved inside the chart', () => {
    const year = MONTHS.slice(0, 12);
    expect(periodTicksOf(year, 871)).toEqual(
        year.filter((_, index) => index % 2 === 0),
    );
    expect(periodTicksOf(year, 1100)).toEqual(year);
});
