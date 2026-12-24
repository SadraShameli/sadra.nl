import { describe, expect, it } from 'vitest';

import {
    formatConjunctionList,
    formatCount,
    formatCountOf,
    formatCurrency,
    formatDays,
    formatFiniteCurrency,
    formatFixedNumber,
    formatNumber,
    formatOptionalPercent,
    formatSimulatedShare,
    formatSimulatedShareWithError,
    formatWholeOrCentsCurrency,
    NOT_APPLICABLE,
} from '~/lib/format';

describe('formatSimulatedShare: no simulated chance reads as certain', () => {
    it.each([
        [0, 500, 'under 0.6%'],
        [0, 2000, 'under 0.15%'],
        [0, 10_000, 'under 0.03%'],
        [0, 20, 'under 14%'],
        [1, 500, 'over 99.4%'],
        [1, 2000, 'over 99.85%'],
    ])('shows %s of %s trials as %s', (share, trials, text) => {
        expect(formatSimulatedShare(share, trials)).toBe(text);
    });

    it('keeps a share that was seen, and never rounds it to none or all', () => {
        expect(formatSimulatedShare(0.123, 500)).toBe('12.3%');
        expect(formatSimulatedShare(1 / 4000, 4000)).toBe('under 0.1%');
        expect(formatSimulatedShare(3999 / 4000, 4000)).toBe('over 99.9%');
        expect(formatSimulatedShare(0.000001, null, 3)).toBe('under 0.001%');
    });

    it('keeps the exact figure of a share that no trials stand behind', () => {
        expect(formatSimulatedShare(0, null)).toBe('0.0%');
        expect(formatSimulatedShare(1, null)).toBe('100.0%');
    });

    it('drops the error of a bound and keeps it beside a seen share', () => {
        expect(formatSimulatedShareWithError(0, 0, 500)).toBe('under 0.6%');
        expect(formatSimulatedShareWithError(0.5, 0.02, 500)).toBe(
            '50.0% (SE 2.0%)',
        );
        expect(formatSimulatedShareWithError(0.5, null, 500)).toBe('50.0%');
    });
});

describe('formatCountOf', () => {
    it('counts in singular and plural', () => {
        expect(formatCountOf(1, 'check')).toBe('1 check');
        expect(formatCountOf(0, 'check')).toBe('0 checks');
        expect(formatCountOf(1200, 'set')).toBe('1,200 sets');
    });
});

describe('NOT_APPLICABLE', () => {
    it("is the 'n/a' placeholder every optional formatter prints", () => {
        expect(NOT_APPLICABLE).toBe('n/a');
    });
});

describe('formatDays (WP21b: no em dash placeholder)', () => {
    it.each([0, -1, NaN, Infinity])(
        "prints 'n/a' for a missing day count %s",
        (value) => {
            expect(formatDays(value)).toBe(NOT_APPLICABLE);
        },
    );

    it('formats a positive day count to one decimal', () => {
        expect(formatDays(12.34)).toBe('12.3 d');
    });
});

describe('formatOptionalPercent', () => {
    it("prints 'n/a' for a missing ratio", () => {
        expect(formatOptionalPercent(null)).toBe(NOT_APPLICABLE);
    });

    it('formats a present ratio exactly like formatPercent', () => {
        expect(formatOptionalPercent(0.123)).toBe('12.3%');
        expect(formatOptionalPercent(0)).toBe('0.0%');
        expect(formatOptionalPercent(-0.5)).toBe('-50.0%');
    });

    it('honours the fraction digits', () => {
        expect(formatOptionalPercent(0.12345, 2)).toBe('12.35%');
    });
});

describe('formatCurrency', () => {
    it.each([
        [0, 0, '$0'],
        [1234.56, 0, '$1,235'],
        [-1234.56, 2, '-$1,234.56'],
        [250, 2, '$250.00'],
        [0.0123, 4, '$0.0123'],
        [1_000_000.5, 1, '$1,000,000.5'],
        [-0.004, 2, '-$0.00'],
    ])('formats %s with %s decimals as %s', (value, digits, expected) => {
        expect(formatCurrency(value, digits)).toBe(expected);
    });

    it('prints the same text on every call for each number of decimals', () => {
        const values = [0, 7, -12.345, 9_876_543.21];
        for (const digits of [0, 1, 2, 4]) {
            const first = values.map((value) => formatCurrency(value, digits));
            const again = values.map((value) => formatCurrency(value, digits));
            expect(again).toEqual(first);
        }
    });
});

describe('formatFiniteCurrency', () => {
    it.each([Infinity, -Infinity, NaN])("prints 'n/a' for %s", (value) => {
        expect(formatFiniteCurrency(value)).toBe(NOT_APPLICABLE);
        expect(formatFiniteCurrency(value, 4)).toBe(NOT_APPLICABLE);
    });

    it('never prints an infinity symbol', () => {
        expect(formatFiniteCurrency(Infinity)).not.toContain('\u{221E}');
    });

    it.each([0, 1234, -56.5, 0.0123])(
        'formats a finite %s exactly like formatCurrency',
        (value) => {
            expect(formatFiniteCurrency(value)).toBe(formatCurrency(value));
            expect(formatFiniteCurrency(value, 4)).toBe(
                formatCurrency(value, 4),
            );
        },
    );

    it('defaults to whole dollars', () => {
        expect(formatFiniteCurrency(1234.56)).toBe('$1,235');
        expect(formatFiniteCurrency(0.0123, 4)).toBe('$0.0123');
    });
});

describe('formatWholeOrCentsCurrency (R-8: one whole-dollars-or-cents gate formatter)', () => {
    it('prints a whole-dollar gate with no cents', () => {
        expect(formatWholeOrCentsCurrency(500)).toBe('$500');
        expect(formatWholeOrCentsCurrency(1500)).toBe('$1,500');
    });

    it('prints a sub-dollar or fractional gate in cents', () => {
        expect(formatWholeOrCentsCurrency(0.01)).toBe('$0.01');
        expect(formatWholeOrCentsCurrency(250.5)).toBe('$250.50');
    });

    it('compacts a whole-dollar gate of $1,000 or more when asked', () => {
        expect(formatWholeOrCentsCurrency(1500, { compact: true })).toBe(
            '$1.5K',
        );
        expect(formatWholeOrCentsCurrency(500, { compact: true })).toBe('$500');
    });

    it('keeps cents for a fractional gate even when compact', () => {
        expect(formatWholeOrCentsCurrency(0.01, { compact: true })).toBe(
            '$0.01',
        );
        expect(formatWholeOrCentsCurrency(1500.25, { compact: true })).toBe(
            '$1,500.25',
        );
    });
});

describe('formatConjunctionList (WP39f: one list formatter for the CLI and the web)', () => {
    it.each([
        [[], ''],
        [['$150'], '$150'],
        [['$150', '$1,000'], '$150 and $1,000'],
        [
            ['transition credit', 'capital returned', 'liquidation payout'],
            'transition credit, capital returned and liquidation payout',
        ],
    ] as const)('joins %j as %j with no Oxford comma', (items, expected) => {
        expect(formatConjunctionList(items)).toBe(expected);
    });
});

describe('number formatters', () => {
    it('groups a whole count and rounds away decimals', () => {
        expect(formatCount(12_345)).toBe('12,345');
        expect(formatCount(2.6)).toBe('3');
    });

    it('keeps up to the given decimals and drops trailing zeros', () => {
        expect(formatNumber(1234.5)).toBe('1,234.5');
        expect(formatNumber(0.123456, 3)).toBe('0.123');
    });

    it('always shows the given decimals, without a currency symbol', () => {
        expect(formatFixedNumber(1234.5)).toBe('1,234.50');
        expect(formatFixedNumber(7, 0)).toBe('7');
    });
});
