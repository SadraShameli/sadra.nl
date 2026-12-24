'use client';

import {
    type ColumnFiltersState,
    type ColumnVisibilityState,
    flexRender,
    type Header,
    type ReactTable,
    type RowData,
    type RowSelectionState,
    type SortingState,
    useTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronRight, ChevronsUpDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Fragment, useState } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { hideableColumnsOf } from '~/components/ui/data-table-columns-menu';
import {
    DataTableClientPagination,
    DataTablePendingPager,
    DataTableServerPaginationControls,
} from '~/components/ui/data-table-pagination';
import { isFoundBySearch } from '~/components/ui/data-table-search';
import {
    type DataTableSearch,
    DataTableToolbar,
} from '~/components/ui/data-table-toolbar';
import {
    columnNameOf,
    DATA_TABLE_ALIGN_CLASS_NAME,
    DataTableAlign,
    type DataTableColumn,
    type DataTableColumnMeta,
    dataTableFeatures,
    DataTableKind,
    DataTableNarrowLayout,
    type DataTableRow,
    type DataTableServerPagination,
    type DataTableSlot,
} from '~/components/ui/data-table.features';
import { EmptyState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableGroupHeader,
    TableHead,
    TableHeader,
    TableRow,
    TableRowHeader,
} from '~/components/ui/table';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import {
    DATA_TABLE_PAGE_SIZE,
    DATA_TABLE_SMALLEST_PAGE_SIZE,
} from './data-table-page-size';

export { DATA_TABLE_PAGE_SIZE } from './data-table-page-size';

const COLUMNS_MENU_MINIMUM = 3;

const CURRENT_ROW_CLASS =
    'data-[current=true]:bg-primary/10 data-[current=true]:font-semibold data-[current=true]:text-foreground';

const CARD_LAYOUT_CLASS = {
    actionsCell:
        'table-cards:absolute table-cards:top-2 table-cards:right-3 table-cards:h-auto table-cards:w-auto! table-cards:p-0!',
    body: 'table-cards:flex table-cards:flex-col',
    fullRow: 'table-cards:block',
    fullRowCell: 'table-cards:block',
    header: 'table-cards:hidden',
    hidden: 'table-cards:hidden',
    labelledCell:
        'table-cards:flex table-cards:flex-wrap table-cards:items-baseline table-cards:justify-between table-cards:gap-x-4 table-cards:h-auto table-cards:gap-y-0.5 table-cards:p-0! table-cards:text-right table-cards:break-words table-cards:[&>*]:ml-auto table-cards:[&>*]:max-w-full table-cards:[&>*]:min-w-0 table-cards:before:max-w-full table-cards:before:text-left table-cards:before:text-sm table-cards:before:text-muted-foreground table-cards:before:content-[attr(data-label)]',
    plainCell:
        'table-cards:block table-cards:h-auto table-cards:min-w-0 table-cards:p-0! table-cards:text-left table-cards:break-words',
    row: 'table-cards:relative table-cards:flex table-cards:flex-col table-cards:gap-1.5 table-cards:px-4 table-cards:py-3',
    rowHeaderCell:
        'table-cards:order-first table-cards:block table-cards:h-auto table-cards:p-0! table-cards:pr-10! table-cards:text-left table-cards:font-medium table-cards:text-ink',
    table: 'table-cards:block table-cards:min-w-0 table-cards:whitespace-normal',
} as const;

const ALL_VISIBLE: ColumnVisibilityState = {};
const NO_SORTING: SortingState = [];

const ARIA_SORT = {
    asc: 'ascending',
    desc: 'descending',
    none: 'none',
} as const;

export type DataTableProperties<TData extends RowData> = {
    'aria-label'?: string;
    caption?: string;
    className?: string;
    columns: DataTableColumn<TData>[];
    data: TData[];
    emptyMessage?: string;
    emptyState?: DataTableSlot<TData>;
    filterPlaceholder?: string;
    getRowCanExpand?: (row: DataTableRow<TData>) => boolean;
    hasExternalFilters?: boolean;
    headerActions?: DataTableSlot<TData>;
    initialColumnVisibility?: ColumnVisibilityState;
    initialSorting?: SortingState;
    isCurrentRow?: (row: TData) => boolean;
    isLoading?: boolean;
    kind?: DataTableKind;
    labelledBy?: string;
    narrowLayout?: DataTableNarrowLayout;
    onResetFilters?: () => void;
    onRowSelectionChange?: (rows: TData[]) => void;
    onSortingChange?: (sorting: SortingState) => void;
    regionLabel?: string;
    renderExpanded?: (row: DataTableRow<TData>) => React.ReactNode;
    rowClassName?: (row: TData) => string | undefined;
    rowGroupHeading?: (row: TData) => React.ReactNode;
    rowId?: (row: TData) => string;
    rowMessage?: (row: TData) => React.ReactNode;
    rowSelection?: boolean;
    search?: DataTableSearch;
    serverPagination?: DataTableServerPagination;
    skeletonRows?: number;
    tableClassName?: string;
    toolbarEnd?: React.ReactNode;
};

export function DataTable<TData extends RowData>({
    'aria-label': ariaLabel,
    caption,
    className,
    columns,
    data,
    emptyMessage,
    emptyState,
    filterPlaceholder,
    getRowCanExpand,
    hasExternalFilters = false,
    headerActions,
    initialColumnVisibility,
    initialSorting,
    isCurrentRow,
    isLoading: isLoadingRows = false,
    kind = DataTableKind.Records,
    labelledBy,
    narrowLayout = DataTableNarrowLayout.Cards,
    onResetFilters,
    onRowSelectionChange,
    onSortingChange,
    regionLabel,
    renderExpanded,
    rowClassName,
    rowGroupHeading,
    rowId,
    rowMessage,
    rowSelection: enableSelection = false,
    search,
    serverPagination,
    skeletonRows = 5,
    tableClassName,
    toolbarEnd,
}: DataTableProperties<TData>) {
    const { format, t } = useText('common.table');
    const isLoading = useIsPagePending() || isLoadingRows;
    const firstSorting = initialSorting ?? NO_SORTING;
    const firstVisibility = initialColumnVisibility ?? ALL_VISIBLE;
    const [sorting, setSorting] = useState<SortingState>(firstSorting);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] =
        useState<ColumnVisibilityState>(firstVisibility);
    const [globalFilter, setGlobalFilter] = useState('');
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [page, setPage] = useState({ index: 0, size: DATA_TABLE_PAGE_SIZE });
    const [loadedCount, setLoadedCount] = useState(data.length);
    const showFirstPage = () => setPage((shown) => ({ ...shown, index: 0 }));
    if (loadedCount !== data.length) {
        setLoadedCount(data.length);
        showFirstPage();
    }

    const isServerPaged = serverPagination !== undefined;
    const hasTools =
        isServerPaged ||
        (kind === DataTableKind.Records
            ? isLoading || data.length > 0 || search !== undefined
            : kind === DataTableKind.Comparison &&
              (isLoading ? skeletonRows : data.length) >
                  DATA_TABLE_SMALLEST_PAGE_SIZE);
    const pendingRows = hasTools
        ? Math.min(skeletonRows, page.size)
        : skeletonRows;
    const changeSorting = (next: SortingState) => {
        setSorting(next);
        showFirstPage();
        onSortingChange?.(next);
    };

    const table = useTable({
        autoResetExpanded: false,
        autoResetPageIndex: false,
        columns: columns.map(withMissingLast),
        data,
        defaultColumn: { sortUndefined: 'last' },
        enableMultiSort: false,
        enableRowSelection: enableSelection,
        enableSorting:
            kind !== DataTableKind.Sequence &&
            (!isServerPaged || onSortingChange !== undefined),
        enableSortingRemoval: false,
        features: dataTableFeatures,
        getColumnCanGlobalFilter: () => true,
        getRowCanExpand,
        getRowId: rowId ? (row) => rowId(row) : (_row, index) => String(index),
        globalFilterFn: (row, columnId, query: string) =>
            isFoundBySearch(row.getValue(columnId), query, format.date),
        manualPagination: isServerPaged,
        manualSorting: onSortingChange !== undefined,
        onColumnFiltersChange: (updater) => {
            setColumnFilters(updater);
            showFirstPage();
        },
        onColumnVisibilityChange: setColumnVisibility,
        onGlobalFilterChange: setGlobalFilter,
        onPaginationChange: (updater) => {
            const shown = { pageIndex: page.index, pageSize: page.size };
            const next =
                typeof updater === 'function' ? updater(shown) : updater;
            setPage({ index: next.pageIndex, size: next.pageSize });
        },
        onRowSelectionChange: (updater) => {
            const next =
                typeof updater === 'function' ? updater(rowSelection) : updater;
            setRowSelection(next);
            if (!onRowSelectionChange) return;
            const selectedRows = table
                .getFilteredRowModel()
                .rows.filter((r) => next[r.id])
                .map((r) => r.original);
            onRowSelectionChange(selectedRows);
        },
        onSortingChange: (updater) =>
            changeSorting(
                typeof updater === 'function' ? updater(sorting) : updater,
            ),
        sortDescFirst: false,
        state: {
            columnFilters,
            columnVisibility,
            globalFilter,
            pagination: {
                pageIndex: page.index,
                pageSize:
                    serverPagination?.pageSize ??
                    (hasTools ? page.size : Infinity),
            },
            rowSelection,
            sorting,
        },
    });

    const lastPageIndex = Math.max(0, table.getPageCount() - 1);
    if (!isServerPaged && page.index > lastPageIndex)
        setPage({ ...page, index: lastPageIndex });

    const isCards = narrowLayout === DataTableNarrowLayout.Cards;
    const colCount = table.getVisibleLeafColumns().length;
    const pageRows = table.getRowModel().rows;
    const shownSearch =
        search ??
        (isServerPaged
            ? undefined
            : {
                  onChange: (value: string) => {
                      setGlobalFilter(value);
                      showFirstPage();
                  },
                  value: globalFilter,
              });
    const canReset =
        hasExternalFilters ||
        columnFilters.length > 0 ||
        (shownSearch !== undefined && shownSearch.value !== '') ||
        !isSameSorting(sorting, firstSorting) ||
        !isSameVisibility(columnVisibility, firstVisibility);
    const reset = () => {
        if (shownSearch?.value !== '') shownSearch?.onChange('');
        setColumnFilters([]);
        setColumnVisibility(firstVisibility);
        if (!isSameSorting(sorting, firstSorting)) changeSorting(firstSorting);
        showFirstPage();
        onResetFilters?.();
    };

    return (
        <div
            className={cn('flex w-full min-w-0 flex-col gap-3', className)}
            data-slot="data-table"
        >
            {(hasTools ||
                headerActions !== undefined ||
                toolbarEnd !== undefined) && (
                <DataTableToolbar
                    canReset={canReset}
                    end={toolbarEnd}
                    filters={renderDataTableSlot(headerActions, table)}
                    hasColumnsMenu={
                        hasTools &&
                        hideableColumnsOf(table).length >= COLUMNS_MENU_MINIMUM
                    }
                    onReset={reset}
                    onSort={changeSorting}
                    search={hasTools ? shownSearch : undefined}
                    searchLabel={filterPlaceholder}
                    sort={sorting[0]}
                    table={table}
                />
            )}
            <div
                className="min-w-0 overflow-hidden rounded-lg border border-line"
                data-slot="data-table-frame"
            >
                <Table
                    aria-busy={isLoading}
                    aria-label={ariaLabel}
                    aria-labelledby={labelledBy}
                    className={cn(
                        'min-w-max whitespace-nowrap',
                        isCards && CARD_LAYOUT_CLASS.table,
                        tableClassName,
                    )}
                    containerProps={
                        labelledBy === undefined && regionLabel === undefined
                            ? undefined
                            : {
                                  'aria-label': regionLabel,
                                  'aria-labelledby': labelledBy,
                                  role: 'region',
                                  tabIndex: 0,
                              }
                    }
                >
                    {caption === undefined ? null : (
                        <TableCaption className="sr-only">
                            {caption}
                        </TableCaption>
                    )}
                    <TableHeader
                        className={
                            isCards ? CARD_LAYOUT_CLASS.header : undefined
                        }
                    >
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <DataTableHead
                                        header={header}
                                        isSortable={header.column.getCanSort()}
                                        key={header.id}
                                        sorted={header.column.getIsSorted()}
                                    />
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody
                        className={isCards ? CARD_LAYOUT_CLASS.body : undefined}
                        key={isLoading ? 'skeleton' : 'data'}
                    >
                        {isLoading ? (
                            Array.from({ length: pendingRows }, (_, index) => (
                                <TableRow
                                    className={
                                        isCards
                                            ? CARD_LAYOUT_CLASS.row
                                            : undefined
                                    }
                                    key={`skeleton-${index}`}
                                >
                                    {table
                                        .getVisibleLeafColumns()
                                        .map((column) => (
                                            <DataTableLoadingCell
                                                column={column.columnDef}
                                                isCards={isCards}
                                                key={column.id}
                                                rowIndex={index}
                                            />
                                        ))}
                                </TableRow>
                            ))
                        ) : pageRows.length === 0 ? (
                            <TableRow className="hover:bg-transparent table-cards:block">
                                <TableCell
                                    className="p-0! table-cards:block"
                                    colSpan={colCount}
                                >
                                    {renderDataTableSlot(emptyState, table) ?? (
                                        <EmptyState
                                            title={emptyMessage ?? t('empty')}
                                        />
                                    )}
                                </TableCell>
                            </TableRow>
                        ) : (
                            pageRows.map((row) => {
                                const groupHeading = rowGroupHeading?.(
                                    row.original,
                                );
                                if (
                                    groupHeading !== undefined &&
                                    groupHeading !== null
                                ) {
                                    return (
                                        <TableRow
                                            className={cn(
                                                'border-t bg-muted/30 hover:bg-muted/30',
                                                isCards &&
                                                    CARD_LAYOUT_CLASS.fullRow,
                                            )}
                                            key={row.id}
                                        >
                                            <TableGroupHeader
                                                className={
                                                    isCards
                                                        ? CARD_LAYOUT_CLASS.fullRowCell
                                                        : undefined
                                                }
                                                colSpan={colCount}
                                            >
                                                {groupHeading}
                                            </TableGroupHeader>
                                        </TableRow>
                                    );
                                }
                                const message = rowMessage?.(row.original);
                                const cells = row.getVisibleCells();
                                const shownCells =
                                    message === undefined || message === null
                                        ? cells
                                        : cells.slice(0, 1);
                                const isCurrent =
                                    isCurrentRow?.(row.original) === true;
                                return (
                                    <Fragment key={row.id}>
                                        <TableRow
                                            aria-current={
                                                isCurrent ? 'true' : undefined
                                            }
                                            className={cn(
                                                CURRENT_ROW_CLASS,
                                                isCards &&
                                                    CARD_LAYOUT_CLASS.row,
                                                rowClassName?.(row.original),
                                            )}
                                            data-current={
                                                isCurrent ? true : undefined
                                            }
                                            data-state={
                                                row.getIsSelected()
                                                    ? 'selected'
                                                    : undefined
                                            }
                                        >
                                            {shownCells.map((cell) => {
                                                const meta =
                                                    cell.column.columnDef.meta;
                                                const align = meta?.align;
                                                const CellTag =
                                                    meta?.isRowHeader === true
                                                        ? TableRowHeader
                                                        : TableCell;
                                                const phoneLabel = isCards
                                                    ? phoneLabelOf(
                                                          cell.column.columnDef,
                                                      )
                                                    : undefined;
                                                return (
                                                    <CellTag
                                                        className={cn(
                                                            align &&
                                                                DATA_TABLE_ALIGN_CLASS_NAME[
                                                                    align
                                                                ],
                                                            isCards &&
                                                                cardCellClassOf(
                                                                    cell.column
                                                                        .columnDef,
                                                                    phoneLabel,
                                                                ),
                                                        )}
                                                        data-label={phoneLabel}
                                                        key={cell.id}
                                                    >
                                                        <div>
                                                            <DataTableCellContent
                                                                context={cell.getContext()}
                                                                render={
                                                                    cell.column
                                                                        .columnDef
                                                                        .cell
                                                                }
                                                            />
                                                        </div>
                                                    </CellTag>
                                                );
                                            })}
                                            {shownCells.length <
                                                cells.length && (
                                                <TableCell
                                                    className={
                                                        isCards
                                                            ? CARD_LAYOUT_CLASS.plainCell
                                                            : undefined
                                                    }
                                                    colSpan={
                                                        cells.length -
                                                        shownCells.length
                                                    }
                                                >
                                                    {message}
                                                </TableCell>
                                            )}
                                        </TableRow>
                                        {renderExpanded &&
                                            row.getIsExpanded() && (
                                                <TableRow
                                                    className={cn(
                                                        'hover:bg-transparent',
                                                        isCards &&
                                                            CARD_LAYOUT_CLASS.fullRow,
                                                    )}
                                                >
                                                    <TableCell
                                                        className={cn(
                                                            'p-0',
                                                            isCards &&
                                                                CARD_LAYOUT_CLASS.fullRowCell,
                                                        )}
                                                        colSpan={colCount}
                                                    >
                                                        {renderExpanded(row)}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                    </Fragment>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
            {isLoading ? (
                (isServerPaged || hasTools) && <DataTablePendingPager />
            ) : serverPagination === undefined ? (
                hasTools && (
                    <DataTableClientPagination
                        onPageSizeChange={(size) => setPage({ index: 0, size })}
                        table={table}
                    />
                )
            ) : (
                <DataTableServerPaginationControls
                    pagination={serverPagination}
                    rowCount={pageRows.length}
                />
            )}
        </div>
    );
}

export function dataTableExpanderColumn<
    TData extends RowData,
>(): DataTableColumn<TData> {
    return {
        cell: ({ row }) =>
            row.getCanExpand() && (
                <ExpandButton
                    isExpanded={row.getIsExpanded()}
                    onToggle={row.getToggleExpandedHandler()}
                />
            ),
        enableSorting: false,
        header: ExpandHeader,
        id: 'expander',
        meta: { isHeaderHidden: true },
    };
}

function cardCellClassOf<TData extends RowData>(
    column: DataTableColumn<TData>,
    label: string | undefined,
): string {
    const { meta } = column;
    if (meta?.isHiddenInCards === true) return CARD_LAYOUT_CLASS.hidden;
    if (meta?.isRowActions === true) return CARD_LAYOUT_CLASS.actionsCell;
    if (meta?.isRowHeader === true) return CARD_LAYOUT_CLASS.rowHeaderCell;
    return label === undefined
        ? CARD_LAYOUT_CLASS.plainCell
        : CARD_LAYOUT_CLASS.labelledCell;
}

function DataTableCellContent<TContext>({
    context,
    render,
}: {
    readonly context: TContext;
    readonly render:
        ((context: TContext) => React.ReactNode) | React.ReactNode | undefined;
}) {
    return typeof render === 'function' ? render(context) : render;
}

function DataTableHead<TData extends RowData>({
    header,
    isSortable,
    sorted,
}: {
    readonly header: Header<typeof dataTableFeatures, TData>;
    readonly isSortable: boolean;
    readonly sorted: 'asc' | 'desc' | false;
}) {
    const { column } = header;
    const { align, isHeaderHidden, label } = column.columnDef.meta ?? {};
    const title =
        label ?? flexRender(column.columnDef.header, header.getContext());
    const Icon =
        sorted === false
            ? ChevronsUpDown
            : sorted === 'asc'
              ? ArrowUp
              : ArrowDown;
    return (
        <TableHead
            aria-sort={
                isSortable
                    ? ARIA_SORT[sorted === false ? 'none' : sorted]
                    : undefined
            }
            className={align && DATA_TABLE_ALIGN_CLASS_NAME[align]}
            scope="col"
        >
            {header.isPlaceholder ? null : isSortable ? (
                <button
                    className={cn(
                        '-mx-2 inline-flex h-7 items-center gap-1.5 rounded-md px-2 transition-colors hover:bg-surface-high hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        sorted !== false && 'text-ink',
                        align === DataTableAlign.End && 'flex-row-reverse',
                    )}
                    onClick={column.getToggleSortingHandler()}
                    type="button"
                >
                    {title}
                    <Icon
                        aria-hidden
                        className={cn(
                            'size-3.5',
                            sorted === false && 'opacity-40',
                        )}
                    />
                </button>
            ) : isHeaderHidden === true ? (
                <span className="sr-only">{title}</span>
            ) : (
                title
            )}
        </TableHead>
    );
}

function DataTableLoadingCell<TData extends RowData>({
    column,
    isCards,
    rowIndex,
}: {
    readonly column: DataTableColumn<TData>;
    readonly isCards: boolean;
    readonly rowIndex: number;
}) {
    const label = isCards ? phoneLabelOf(column) : undefined;
    const align = column.meta?.align;
    return (
        <TableCell
            className={cn(
                align && DATA_TABLE_ALIGN_CLASS_NAME[align],
                isCards && cardCellClassOf(column, label),
            )}
            data-label={label}
        >
            {column.meta?.pending?.(rowIndex) ?? (
                <DataTableLoadingValue meta={column.meta} />
            )}
        </TableCell>
    );
}

function DataTableLoadingValue({
    meta,
}: {
    readonly meta: DataTableColumnMeta | undefined;
}) {
    if (meta?.isRowActions === true) {
        return (
            <span className="inline-flex size-8 items-center justify-center">
                <SkeletonText className="w-4" />
            </span>
        );
    }
    if (meta?.isHeaderHidden === true) return <SkeletonText className="w-4" />;
    return (
        <SkeletonText
            className={meta?.isRowHeader === true ? 'w-32' : 'w-20'}
        />
    );
}

function ExpandButton({
    isExpanded,
    onToggle,
}: {
    readonly isExpanded: boolean;
    readonly onToggle: () => void;
}) {
    const t = useTranslations('common.table');
    return (
        <button
            aria-expanded={isExpanded}
            aria-label={t(isExpanded ? 'hideDetails' : 'showDetails')}
            className="flex size-6 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            onClick={onToggle}
            type="button"
        >
            <ChevronRight
                className={cn(
                    'size-4 transition-transform',
                    isExpanded && 'rotate-90',
                )}
            />
        </button>
    );
}

function ExpandHeader() {
    const t = useTranslations('common.table');
    return t('expand');
}

function isSameSorting(left: SortingState, right: SortingState): boolean {
    return (
        left.length === right.length &&
        left.every(
            (sort, index) =>
                sort.id === right[index]?.id && sort.desc === right[index].desc,
        )
    );
}

function isSameVisibility(
    left: ColumnVisibilityState,
    right: ColumnVisibilityState,
): boolean {
    return [...Object.keys(left), ...Object.keys(right)].every(
        (id) => (left[id] ?? true) === (right[id] ?? true),
    );
}

function phoneLabelOf<TData extends RowData>(
    column: DataTableColumn<TData>,
): string | undefined {
    const { meta } = column;
    return meta?.isRowHeader === true || meta?.isRowActions === true
        ? undefined
        : columnNameOf(column);
}

function renderDataTableSlot<TData extends RowData>(
    slot: DataTableSlot<TData> | undefined,
    table: ReactTable<typeof dataTableFeatures, TData>,
): React.ReactNode {
    return typeof slot === 'function' ? slot(table) : slot;
}

function withMissingLast<TData extends RowData>(
    column: DataTableColumn<TData>,
): DataTableColumn<TData> {
    if ('accessorKey' in column && typeof column.accessorKey === 'string') {
        const { accessorKey, ...rest } = column;
        return {
            ...rest,
            accessorFn: (row) => row[accessorKey as keyof TData] ?? undefined,
            id: column.id ?? accessorKey,
        };
    }
    if ('accessorFn' in column) {
        const read = column.accessorFn;
        return {
            ...column,
            accessorFn: (row, index) => read(row, index) ?? undefined,
        };
    }
    return column;
}

export {
    DataTableAlign,
    type DataTableColumn,
    type DataTableColumnMeta,
    type DataTableCore,
    DataTableFilterFunction,
    type DataTableInstance,
    DataTableKind,
    DataTableNarrowLayout,
    type DataTableRow,
    type DataTableServerPagination,
    type DataTableSlot,
    DataTableSortFunction,
    hasActiveTableFilter,
} from '~/components/ui/data-table.features';
