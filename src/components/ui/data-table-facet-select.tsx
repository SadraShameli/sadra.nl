'use client';

import { type Column, type RowData } from '@tanstack/react-table';

import { type dataTableFeatures } from '~/components/ui/data-table.features';
import {
    FilterSelect,
    type FilterSelectOption,
} from '~/components/ui/filter-select';
import { useLocaleFormat } from '~/lib/i18n/useText';

export type DataTableFacetSelectProperties<TData extends RowData> = {
    column: Column<typeof dataTableFeatures, TData> | undefined;
    format?: (value: string) => React.ReactNode;
    label?: string;
    placeholder: string;
};

export function DataTableFacetSelect<TData extends RowData>({
    column,
    format,
    label,
    placeholder,
}: DataTableFacetSelectProperties<TData>) {
    const { collator } = useLocaleFormat();
    if (!column) return null;

    const chosen = column.getFilterValue() as string | undefined;
    const options = [
        ...new Set([
            ...column.getFacetedUniqueValues().keys(),
            ...(chosen === undefined ? [] : [chosen]),
        ]),
    ]
        .filter((value): value is string => typeof value === 'string')
        .map((value) => ({
            label: format ? format(value) : value,
            value,
        }))
        .toSorted((a, b) => collator.compare(sortText(a), sortText(b)));

    return (
        <FilterSelect
            label={label}
            onValueChange={(next) => column.setFilterValue(next)}
            options={options}
            placeholder={placeholder}
            value={chosen}
        />
    );
}

function sortText({ label, value }: FilterSelectOption): string {
    return typeof label === 'string' ? label : value;
}
