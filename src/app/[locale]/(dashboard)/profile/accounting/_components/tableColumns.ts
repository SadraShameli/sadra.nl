import { type RowData } from '@tanstack/react-table';

import { type DataTableColumn } from '~/components/ui/data-table';

export function columnWhenAnyRow<TRow extends RowData>(
    rows: readonly TRow[],
    hasValue: (row: TRow) => boolean,
    column: DataTableColumn<TRow>,
    isExpected = false,
): DataTableColumn<TRow>[] {
    return isExpected || rows.some(hasValue) ? [column] : [];
}

export function labelledColumn<TRow extends RowData>({
    codeOf,
    collator,
    id,
    labelOf,
    ...column
}: Pick<DataTableColumn<TRow>, 'cell' | 'enableSorting' | 'header' | 'meta'> & {
    readonly codeOf: (row: TRow) => string;
    readonly collator: Intl.Collator;
    readonly id: string;
    readonly labelOf: (value: string) => string;
}): DataTableColumn<TRow> {
    const textOf = (row: TRow) => labelOf(codeOf(row));
    return {
        ...column,
        accessorFn: textOf,
        filterFn: (row, _columnId, filterValue: string) =>
            codeOf(row.original) === filterValue,
        getUniqueValues: (row) => [codeOf(row)],
        id,
        sortFn: (left, right) =>
            collator.compare(textOf(left.original), textOf(right.original)),
    };
}
