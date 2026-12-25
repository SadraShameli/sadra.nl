import { describe, expect, it } from 'vitest';

import {
    accountingChartPeriods,
    accountingDateRangeSchema,
    AccountingGrouping,
    accountingGroupingOptions,
    accountingRangeWithin,
    defaultAccountingGrouping,
    MAX_ACCOUNTING_PERIODS,
} from '~/lib/accounting/visualization/AccountingPeriod';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

const PERIODS = 'accounting.visualizations.periods';
const ENGLISH = textIn(Locale.English, PERIODS);

describe('accountingDateRangeSchema', () => {
    it('accepts an inclusive single leap day', () => {
        const range = { from: '2024-02-29', to: '2024-02-29' };

        expect(accountingDateRangeSchema.parse(range)).toEqual(range);
    });

    it.each([
        { from: '2023-02-29', to: '2023-03-01' },
        { from: '2024-02-01', to: '2024-02-30' },
        { from: '2024-2-01', to: '2024-02-02' },
        { from: '2024-02-02', to: '2024-02-01' },
        { from: '2024-02-01T00:00:00Z', to: '2024-02-02' },
    ])('rejects an invalid range from $from to $to', (range) => {
        expect(accountingDateRangeSchema.safeParse(range).success).toBe(false);
    });
});

describe('accountingRangeWithin', () => {
    const books = { from: '2025-11-01', to: '2026-12-19' };

    it('starts and ends a year where the books start and end', () => {
        expect(
            accountingRangeWithin(
                { from: '2025-01-01', to: '2025-12-31' },
                books,
            ),
        ).toEqual({ from: '2025-11-01', to: '2025-12-31' });
        expect(
            accountingRangeWithin(
                { from: '2026-01-01', to: '2026-12-31' },
                books,
            ),
        ).toEqual({ from: '2026-01-01', to: '2026-12-19' });
    });

    it('keeps a range that lies outside the books', () => {
        const range = { from: '2024-01-01', to: '2024-12-31' };
        expect(accountingRangeWithin(range, books)).toEqual(range);
    });
});

describe('accountingChartPeriods', () => {
    it('includes each calendar day across a leap day', () => {
        const periods = accountingChartPeriods(
            ENGLISH,
            { from: '2024-02-28', to: '2024-03-01' },
            AccountingGrouping.Day,
        );

        expect(periods).toEqual([
            { from: '2024-02-28', label: '28 Feb 2024', to: '2024-02-28' },
            { from: '2024-02-29', label: '29 Feb 2024', to: '2024-02-29' },
            { from: '2024-03-01', label: '1 Mar 2024', to: '2024-03-01' },
        ]);
    });

    it('splits weeks on Mondays and clips both edges across a clock change', () => {
        const periods = accountingChartPeriods(
            ENGLISH,
            { from: '2024-03-30', to: '2024-04-09' },
            AccountingGrouping.Week,
        );

        expect(periods).toEqual([
            { from: '2024-03-30', label: '30 Mar 2024', to: '2024-03-31' },
            { from: '2024-04-01', label: '1 Apr 2024', to: '2024-04-07' },
            { from: '2024-04-08', label: '8 Apr 2024', to: '2024-04-09' },
        ]);
    });

    it('uses calendar months and clips both ends of the selected range', () => {
        const periods = accountingChartPeriods(
            ENGLISH,
            { from: '2024-01-31', to: '2024-03-02' },
            AccountingGrouping.Month,
        );

        expect(periods).toEqual([
            { from: '2024-01-31', label: 'Jan 2024', to: '2024-01-31' },
            { from: '2024-02-01', label: 'Feb 2024', to: '2024-02-29' },
            { from: '2024-03-01', label: 'Mar 2024', to: '2024-03-02' },
        ]);
    });

    it('offers individual calendar months for a six-year history', () => {
        const range = { from: '2020-11-20', to: '2026-10-13' };

        expect(accountingGroupingOptions(range)).toEqual([
            AccountingGrouping.Month,
            AccountingGrouping.Quarter,
            AccountingGrouping.Year,
        ]);
        expect(defaultAccountingGrouping(range)).toBe(AccountingGrouping.Year);

        const periods = accountingChartPeriods(
            ENGLISH,
            range,
            AccountingGrouping.Month,
        );
        expect(periods).toHaveLength(72);
        expect(periods[0]).toEqual({
            from: range.from,
            label: 'Nov 2020',
            to: '2020-11-30',
        });
        expect(periods).toContainEqual({
            from: '2024-02-01',
            label: 'Feb 2024',
            to: '2024-02-29',
        });
        expect(periods.at(-1)).toEqual({
            from: '2026-10-01',
            label: 'Oct 2026',
            to: range.to,
        });
    });

    it('permits up to 120 calendar months including the clipped endpoints', () => {
        const range = { from: '2020-01-14', to: '2029-12-02' };
        const oversized = { ...range, to: '2030-01-01' };

        expect(accountingGroupingOptions(range)).toContain(
            AccountingGrouping.Month,
        );
        expect(
            accountingChartPeriods(ENGLISH, range, AccountingGrouping.Month),
        ).toHaveLength(120);
        expect(accountingGroupingOptions(oversized)).not.toContain(
            AccountingGrouping.Month,
        );
        expect(() =>
            accountingChartPeriods(
                ENGLISH,
                oversized,
                AccountingGrouping.Month,
            ),
        ).toThrow(RangeError);
    });

    it('uses calendar quarters in chronological order across a year boundary', () => {
        const periods = accountingChartPeriods(
            ENGLISH,
            { from: '2023-12-15', to: '2024-10-01' },
            AccountingGrouping.Quarter,
        );

        expect(periods).toEqual([
            { from: '2023-12-15', label: 'Q4 2023', to: '2023-12-31' },
            { from: '2024-01-01', label: 'Q1 2024', to: '2024-03-31' },
            { from: '2024-04-01', label: 'Q2 2024', to: '2024-06-30' },
            { from: '2024-07-01', label: 'Q3 2024', to: '2024-09-30' },
            { from: '2024-10-01', label: 'Q4 2024', to: '2024-10-01' },
        ]);
    });

    it('uses calendar years without the native Date constructor offset for low years', () => {
        const periods = accountingChartPeriods(
            ENGLISH,
            { from: '0099-12-31', to: '0100-01-02' },
            AccountingGrouping.Year,
        );

        expect(periods).toEqual([
            { from: '0099-12-31', label: '0099', to: '0099-12-31' },
            { from: '0100-01-01', label: '0100', to: '0100-01-02' },
        ]);
    });

    it('labels periods in the language of the reader with the same dates', () => {
        const dutch = textIn(Locale.Dutch, PERIODS);
        const range = { from: '2024-03-01', to: '2024-05-31' };

        expect(
            accountingChartPeriods(dutch, range, AccountingGrouping.Month).map(
                ({ label }) => label,
            ),
        ).toEqual(['mrt 2024', 'apr 2024', 'mei 2024']);
        expect(
            accountingChartPeriods(dutch, range, AccountingGrouping.Quarter),
        ).toEqual([
            { from: '2024-03-01', label: 'K1 2024', to: '2024-03-31' },
            { from: '2024-04-01', label: 'K2 2024', to: '2024-05-31' },
        ]);
    });

    it('rejects an oversized fine grouping before emitting partial results', () => {
        const range = { from: '1900-01-01', to: '9999-12-31' };

        expect(() =>
            accountingChartPeriods(ENGLISH, range, AccountingGrouping.Day),
        ).toThrow(RangeError);
    });

    it('covers an unusually long range with bounded and accurately labeled multi-year periods', () => {
        const range = { from: '0000-12-20', to: '9999-01-07' };
        const periods = accountingChartPeriods(
            ENGLISH,
            range,
            AccountingGrouping.Year,
        );

        expect(periods.length).toBeLessThanOrEqual(MAX_ACCOUNTING_PERIODS);
        expect(periods[0]?.from).toBe(range.from);
        expect(periods.at(-1)?.to).toBe(range.to);
        expect(
            periods.every(
                ({ from, label, to }) => label === `${from} to ${to}`,
            ),
        ).toBe(true);
        expect(periods.slice(1).map(({ from }) => Date.parse(from))).toEqual(
            periods.slice(0, -1).map(({ to }) => Date.parse(to) + 86_400_000),
        );
    });
});

describe('accounting grouping choices', () => {
    it('offers groupings within the limit in order from finer to coarser', () => {
        const range = { from: '2024-01-01', to: '2024-02-17' };

        expect(accountingGroupingOptions(range)).toEqual([
            AccountingGrouping.Day,
            AccountingGrouping.Week,
            AccountingGrouping.Month,
            AccountingGrouping.Quarter,
            AccountingGrouping.Year,
        ]);
        expect(
            accountingChartPeriods(ENGLISH, range, AccountingGrouping.Day),
        ).toHaveLength(MAX_ACCOUNTING_PERIODS);
        expect(
            accountingGroupingOptions({ ...range, to: '2024-02-18' }),
        ).not.toContain(AccountingGrouping.Day);
    });

    it('counts touched weeks, including both clipped edges', () => {
        expect(
            accountingGroupingOptions({ from: '2024-01-07', to: '2024-12-01' }),
        ).toContain(AccountingGrouping.Week);
        expect(
            accountingGroupingOptions({ from: '2024-01-07', to: '2024-12-02' }),
        ).not.toContain(AccountingGrouping.Week);
    });

    it.each([
        ['2024-01-31', AccountingGrouping.Day],
        ['2024-03-31', AccountingGrouping.Week],
        ['2024-12-31', AccountingGrouping.Month],
        ['2027-12-31', AccountingGrouping.Quarter],
        ['9999-12-31', AccountingGrouping.Year],
    ])('defaults a range ending %s to %s', (to, grouping) => {
        expect(defaultAccountingGrouping({ from: '2024-01-01', to })).toBe(
            grouping,
        );
    });

    it('keeps year available even when the range needs multi-year periods', () => {
        expect(
            accountingGroupingOptions({ from: '1900-01-01', to: '2024-12-31' }),
        ).toEqual([AccountingGrouping.Year]);
    });
});
