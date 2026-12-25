import { endOfDay, startOfDay } from 'date-fns';

import { PR_KIND_VALUES, type PrKind } from '~/lib/lifting/types';

export const PR_KIND_ALL = '__all__';

export interface FilterablePr {
    achievedAt: Date | string;
    kind: string;
}

export interface PrDateRange {
    from: Date | undefined;
    to?: Date | undefined;
}

export interface PrFilterCriteria {
    dateRange: PrDateRange | undefined;
    kind: PrKindFilter;
}

export type PrKindFilter = PrKind | typeof PR_KIND_ALL;

export const PR_FILTER_DEFAULTS: PrFilterCriteria = {
    dateRange: undefined,
    kind: PR_KIND_ALL,
};

export const PrFilters = {
    isActive({ dateRange, kind }: PrFilterCriteria): boolean {
        return dateRange?.from !== undefined || kind !== PR_KIND_ALL;
    },

    kindFor(value: string | undefined): PrKindFilter {
        return PR_KIND_VALUES.find((kind) => kind === value) ?? PR_KIND_ALL;
    },

    matching<T extends FilterablePr>(
        rows: readonly T[],
        { dateRange, kind }: PrFilterCriteria,
    ): T[] {
        const byKind = rows.filter(
            (pr) => kind === PR_KIND_ALL || pr.kind === kind,
        );
        if (dateRange?.from === undefined) return byKind;
        const from = startOfDay(dateRange.from);
        const to = endOfDay(dateRange.to ?? dateRange.from);
        return byKind.filter((pr) => {
            const achievedAt = new Date(pr.achievedAt);
            return achievedAt >= from && achievedAt <= to;
        });
    },
};
