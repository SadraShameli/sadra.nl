import {
    type ColumnDef,
    columnFacetingFeature,
    columnFilteringFeature,
    columnVisibilityFeature,
    createCoreRowModel,
    createFacetedRowModel,
    createFacetedUniqueValues,
    createFilteredRowModel,
    createPaginatedRowModel,
    createSortedRowModel,
    filterFn_arrIncludes,
    filterFn_equals,
    filterFn_includesString,
    filterFn_inDateRange,
    filterFn_inNumberRange,
    filterFn_weakEquals,
    globalFilteringFeature,
    metaHelper,
    type ReactTable,
    type Row,
    type RowData,
    rowExpandingFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_basic,
    sortFn_datetime,
    sortFn_text,
    type Table,
    tableFeatures,
} from '@tanstack/react-table';
import { type ReactNode } from 'react';

export const DataTableFilterFunction = {
    ArrIncludes: 'arrIncludes',
    Equals: 'equals',
    IncludesString: 'includesString',
    InDateRange: 'inDateRange',
    InNumberRange: 'inNumberRange',
    WeakEquals: 'weakEquals',
} as const;

export type DataTableFilterFunction =
    (typeof DataTableFilterFunction)[keyof typeof DataTableFilterFunction];

export const DataTableSortFunction = {
    Alphanumeric: 'alphanumeric',
    Basic: 'basic',
    Datetime: 'datetime',
    Text: 'text',
} as const;

export type DataTableSortFunction =
    (typeof DataTableSortFunction)[keyof typeof DataTableSortFunction];

export const dataTableFilterFns = {
    [DataTableFilterFunction.ArrIncludes]: filterFn_arrIncludes,
    [DataTableFilterFunction.Equals]: filterFn_equals,
    [DataTableFilterFunction.IncludesString]: filterFn_includesString,
    [DataTableFilterFunction.InDateRange]: filterFn_inDateRange,
    [DataTableFilterFunction.InNumberRange]: filterFn_inNumberRange,
    [DataTableFilterFunction.WeakEquals]: filterFn_weakEquals,
};

export const dataTableSortFns = {
    [DataTableSortFunction.Alphanumeric]: sortFn_alphanumeric,
    [DataTableSortFunction.Basic]: sortFn_basic,
    [DataTableSortFunction.Datetime]: sortFn_datetime,
    [DataTableSortFunction.Text]: sortFn_text,
};

export const DataTableAlign = {
    Center: 'center',
    End: 'end',
    Start: 'start',
} as const;

export type DataTableAlign =
    (typeof DataTableAlign)[keyof typeof DataTableAlign];

export const DATA_TABLE_ALIGN_CLASS_NAME: Record<DataTableAlign, string> = {
    [DataTableAlign.Center]: 'text-center',
    [DataTableAlign.End]: 'text-right tabular-nums last:pr-5',
    [DataTableAlign.Start]: 'text-left',
};

export enum DataTableKind {
    Comparison = 'comparison',
    Records = 'records',
    Sequence = 'sequence',
}

export const DataTableNarrowLayout = {
    Cards: 'cards',
    Scroll: 'scroll',
} as const;

export enum DataTableCardPriority {
    Detail = 'detail',
    Main = 'main',
}

export enum DataTableColumnKind {
    Date = 'date',
    Number = 'number',
}

export enum DataTableSubject {
    Balances = 'balances',
    Decisions = 'decisions',
    Entries = 'entries',
    Fees = 'fees',
    Firms = 'firms',
    Payouts = 'payouts',
    Plans = 'plans',
    Risks = 'risks',
    Rounds = 'rounds',
    Rows = 'rows',
    RuleBreaks = 'ruleBreaks',
    Subscriptions = 'subscriptions',
    Totals = 'totals',
    Transfers = 'transfers',
}

export type DataTableColumnMeta = {
    align?: DataTableAlign;
    cardPriority?: DataTableCardPriority;
    isHeaderHidden?: boolean;
    isHiddenInCards?: boolean;
    isLongText?: boolean;
    isRowActions?: boolean;
    isRowHeader?: boolean;
    isShortened?: boolean;
    kind?: DataTableColumnKind;
    label?: string;
    pending?: (rowIndex: number) => ReactNode;
};

export type DataTableNarrowLayout =
    (typeof DataTableNarrowLayout)[keyof typeof DataTableNarrowLayout];

export const dataTableFeatures = tableFeatures({
    columnFacetingFeature,
    columnFilteringFeature,
    columnMeta: metaHelper<DataTableColumnMeta>(),
    columnVisibilityFeature,
    coreRowModel: createCoreRowModel(),
    facetedRowModel: createFacetedRowModel(),
    facetedUniqueValues: createFacetedUniqueValues(),
    filteredRowModel: createFilteredRowModel(),
    filterFns: dataTableFilterFns,
    globalFilteringFeature,
    paginatedRowModel: createPaginatedRowModel(),
    rowExpandingFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    sortFns: dataTableSortFns,
});

export type DataTableColumn<TData extends RowData> = ColumnDef<
    typeof dataTableFeatures,
    TData
>;

export type DataTableCore<TData extends RowData> = Table<
    typeof dataTableFeatures,
    TData
>;

export type DataTableInstance<TData extends RowData> = ReactTable<
    typeof dataTableFeatures,
    TData
>;

export type DataTableRow<TData extends RowData> = Row<
    typeof dataTableFeatures,
    TData
>;

export type DataTableServerPagination = {
    hasNextPage: boolean;
    isPending?: boolean;
    onPageIndexChange: (pageIndex: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    pageIndex: number;
    pageSize: number;
    totalCount?: number;
};

export type DataTableSlot<TData extends RowData> =
    ((table: DataTableInstance<TData>) => ReactNode) | ReactNode;

export function columnNameOf<TData extends RowData>(
    column: DataTableColumn<TData>,
): string | undefined {
    const name =
        column.meta?.label ??
        (typeof column.header === 'string' ? column.header : undefined);
    return name === '' ? undefined : name;
}

export function hasActiveTableFilter<TData extends RowData>(
    table: DataTableCore<TData>,
): boolean {
    const { columnFilters } = table.store.state;
    const globalFilter: unknown = table.store.state.globalFilter;
    return (
        columnFilters.length > 0 ||
        (typeof globalFilter === 'string' && globalFilter !== '')
    );
}
