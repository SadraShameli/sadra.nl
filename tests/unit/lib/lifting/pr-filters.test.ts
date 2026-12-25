import { describe, expect, it } from 'vitest';

import {
    PR_FILTER_DEFAULTS,
    PR_KIND_ALL,
    type PrFilterCriteria,
    PrFilters,
} from '~/lib/lifting/pr-filters';

const NOW = new Date(2026, 9, 15, 12, 0, 0);

const ROWS = [
    {
        achievedAt: new Date(2026, 9, 14, 9, 0, 0),
        id: 'a',
        kind: 'estimated_1rm',
    },
    {
        achievedAt: new Date(2026, 9, 5, 23, 30, 0),
        id: 'b',
        kind: 'heaviest_weight',
    },
    {
        achievedAt: new Date(2026, 9, 1, 0, 0, 0),
        id: 'c',
        kind: 'estimated_1rm',
    },
    {
        achievedAt: new Date(2026, 6, 1, 8, 0, 0).toISOString(),
        id: 'd',
        kind: 'reps_at_weight',
    },
    {
        achievedAt: new Date(2024, 0, 1, 8, 0, 0),
        id: 'e',
        kind: 'heaviest_weight',
    },
];

function ids(criteria: Partial<PrFilterCriteria>): string[] {
    return PrFilters.matching(ROWS, {
        ...PR_FILTER_DEFAULTS,
        ...criteria,
    }).map((row) => row.id);
}

describe('PrFilters.matching', () => {
    it('keeps every row with the default criteria', () => {
        expect(ids({})).toEqual(['a', 'b', 'c', 'd', 'e']);
    });

    it('filters by kind', () => {
        expect(ids({ kind: 'heaviest_weight' })).toEqual(['b', 'e']);
    });

    it('treats a custom range as whole local days', () => {
        expect(
            ids({
                dateRange: {
                    from: new Date(2026, 9, 1, 15, 0, 0),
                    to: new Date(2026, 9, 5, 1, 0, 0),
                },
            }),
        ).toEqual(['b', 'c']);
    });

    it('uses the start day as the end of an open custom range', () => {
        expect(
            ids({ dateRange: { from: new Date(2026, 9, 14, 20, 0, 0) } }),
        ).toEqual(['a']);
    });

    it('ignores a date range without a start', () => {
        expect(
            ids({ dateRange: { from: undefined, to: new Date(2024, 0, 1) } }),
        ).toEqual(['a', 'b', 'c', 'd', 'e']);
    });

    it('combines kind with the date filter', () => {
        expect(
            ids({
                dateRange: {
                    from: new Date(2026, 9, 10),
                    to: NOW,
                },
                kind: 'estimated_1rm',
            }),
        ).toEqual(['a']);
    });
});

describe('PrFilters.isActive', () => {
    it('is inactive for the defaults', () => {
        expect(PrFilters.isActive(PR_FILTER_DEFAULTS)).toBe(false);
    });

    it.each<Partial<PrFilterCriteria>>([
        { kind: 'best_volume_set' },
        { dateRange: { from: NOW } },
    ])('is active for %o', (criteria) => {
        expect(PrFilters.isActive({ ...PR_FILTER_DEFAULTS, ...criteria })).toBe(
            true,
        );
    });

    it('stays inactive for a custom range without a start', () => {
        expect(
            PrFilters.isActive({
                ...PR_FILTER_DEFAULTS,
                dateRange: { from: undefined, to: NOW },
            }),
        ).toBe(false);
    });
});

describe('PrFilters parsing', () => {
    it('maps a select value to a PR kind or all kinds', () => {
        expect(PrFilters.kindFor('reps_at_weight')).toBe('reps_at_weight');
        expect(PrFilters.kindFor(undefined)).toBe(PR_KIND_ALL);
        expect(PrFilters.kindFor('nope')).toBe(PR_KIND_ALL);
    });
});
