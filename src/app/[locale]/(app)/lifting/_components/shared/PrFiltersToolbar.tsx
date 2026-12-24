'use client';

import { useTranslations } from 'next-intl';

import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import {
    PR_KIND_ALL,
    PR_RANGE_PRESETS,
    PrFilters,
    PrRangePreset,
} from '~/lib/lifting/pr-filters';
import { PR_KIND_VALUES } from '~/lib/lifting/types';

import type { PrFiltersControls } from './usePrFilters';

export type PrFiltersToolbarProperties = {
    filters: PrFiltersControls;
};

export function PrFiltersToolbar({ filters }: PrFiltersToolbarProperties) {
    const t = useTranslations('lifting');
    const { customRange, kind, range } = filters;
    return (
        <div className="flex flex-wrap items-center gap-2">
            <FilterSelect
                label={t('shared.prKind')}
                onValueChange={(v) => filters.setKind(PrFilters.kindFor(v))}
                options={PR_KIND_VALUES.map((k) => ({
                    label: t(`labels.prKinds.${k}`),
                    value: k,
                }))}
                placeholder={t('shared.allKinds')}
                value={kind === PR_KIND_ALL ? undefined : kind}
            />
            <FilterSelect
                label={t('shared.prPeriod')}
                onValueChange={(v) => filters.setRange(PrFilters.presetFor(v))}
                options={PR_RANGE_PRESETS.filter(
                    (r) => r !== PrRangePreset.All,
                ).map((r) => ({
                    label: t(`labels.ranges.${PrFilters.preset(r).label}`),
                    value: r,
                }))}
                placeholder={t('labels.ranges.all')}
                value={
                    customRange || range === PrRangePreset.All
                        ? undefined
                        : range
                }
            />
            <FilterDateRange
                align="end"
                label={t('shared.prDate')}
                onChange={filters.setCustomRange}
                placeholder={t('shared.customRange')}
                value={customRange}
            />
        </div>
    );
}
