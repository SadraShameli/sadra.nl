'use client';

import {
    type ColumnFiltersState,
    type ColumnVisibilityState,
    type ExpandedState,
    type ReactTable,
    type RowData,
    type RowSelectionState,
    type SortingState,
    useTable,
} from '@tanstack/react-table';
import { useEffect, useMemo, useRef, useState } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import {
    DataTableBodyRow,
    DataTablePendingRow,
} from '~/components/ui/data-table-body-row';
import { DataTableHead } from '~/components/ui/data-table-cells';
import { hideableColumnsOf } from '~/components/ui/data-table-columns-menu';
import { IsInDataTable } from '~/components/ui/data-table-context';
import {
    cardPartsOf,
    DATA_TABLE_CARD_CLASS,
    DATA_TABLE_EDGE_CLASS,
    DATA_TABLE_HEADER_CLASS,
} from '~/components/ui/data-table-layout';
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
    type DataTableColumn,
    dataTableFeatures,
    DataTableKind,
    DataTableNarrowLayout,
    type DataTableRow,
    type DataTableServerPagination,
    type DataTableSlot,
    type DataTableSubject,
} from '~/components/ui/data-table.features';
import { EmptyState } from '~/components/ui/empty-state';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHeader,
    TableRow,
} from '~/components/ui/table';
import { useScrollStrip } from '~/components/useScrollStrip';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import {
    DATA_TABLE_BAR_MINIMUM,
    DATA_TABLE_PAGE_SIZE,
} from './data-table-page-size';

export { DATA_TABLE_PAGE_SIZE } from './data-table-page-size';

const COLUMNS_MENU_MINIMUM = 1;
const PENDING_ROWS = 5;

const ALL_VISIBLE: ColumnVisibilityState = {};
const NO_SORTING: SortingState = [];

export type DataTableProperties<TData extends RowData> = {
    areFiltersFolded?: boolean;
    areFiltersPermanent?: boolean;
    'aria-label'?: string;
    caption?: string;
    className?: string;
    columns: DataTableColumn<TData>[];
    columnsMenuPlace?: HTMLElement | null;
    data: TData[];
    emptyMessage?: string;
    emptyState?: DataTableSlot<TData>;
    filterPlaceholder?: string;
    getRowCanExpand?: (row: DataTableRow<TData>) => boolean;
    hasBar?: boolean;
    hasColumnsMenu?: boolean;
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
    onRowOpen?: (row: TData) => void;
    onRowSelectionChange?: (rows: TData[]) => void;
    onSortingChange?: (sorting: SortingState) => void;
    regionLabel?: string;
    renderExpanded?: (row: DataTableRow<TData>) => React.ReactNode;
    rowClassName?: (row: TData) => string | undefined;
    rowGroupHeading?: (row: TData) => React.ReactNode;
    rowId?: (row: TData) => string;
    rowMessage?: (row: TData) => React.ReactNode;
    rowNote?: (row: TData) => React.ReactNode;
    rowSelection?: boolean;
    search?: DataTableSearch;
    searchSubject?: DataTableSubject;
    serverPagination?: DataTableServerPagination;
    skeletonRows?: number;
    tableClassName?: string;
    toolbarEnd?: React.ReactNode;
    totalRows?: number;
};

export function DataTable<TData extends RowData>({
    areFiltersFolded = false,
    areFiltersPermanent = false,
    'aria-label': ariaLabel,
    caption,
    className,
    columns,
    columnsMenuPlace,
    data,
    emptyMessage,
    emptyState,
    filterPlaceholder,
    getRowCanExpand,
    hasBar = true,
    hasColumnsMenu = false,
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
    onRowOpen,
    onRowSelectionChange,
    onSortingChange,
    regionLabel,
    renderExpanded,
    rowClassName,
    rowGroupHeading,
    rowId,
    rowMessage,
    rowNote,
    rowSelection: enableSelection = false,
    search,
    searchSubject,
    serverPagination,
    skeletonRows,
    tableClassName,
    toolbarEnd,
    totalRows,
}: DataTableProperties<TData>) {
    const { format, t } = useText('common.table');
    const isLoading = useIsPagePending() || isLoadingRows;
    const scrollerReference = useRef<HTMLDivElement>(null);
    const edges = useScrollStrip(scrollerReference, {
        activeKey: undefined,
        activeSelector: '',
    });
    const isWiderThanFrame = edges.hasMoreLeft || edges.hasMoreRight;
    const firstSorting = initialSorting ?? NO_SORTING;
    const firstVisibility = initialColumnVisibility ?? ALL_VISIBLE;
    const [sorting, setSorting] = useState<SortingState>(firstSorting);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] =
        useState<ColumnVisibilityState>(firstVisibility);
    const [expanded, setExpanded] = useState<ExpandedState>({});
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
    const isFiltered =
        hasExternalFilters ||
        columnFilters.length > 0 ||
        (search?.value ?? globalFilter) !== '';
    const total =
        totalRows ??
        (serverPagination === undefined
            ? data.length
            : serverTotalOf(serverPagination, data.length));
    const pendingTotal =
        skeletonRows ??
        (kind === DataTableKind.Records
            ? DATA_TABLE_BAR_MINIMUM
            : PENDING_ROWS);
    const hasTools =
        hasBar &&
        kind !== DataTableKind.Sequence &&
        ((isLoading ? pendingTotal : total) >= DATA_TABLE_BAR_MINIMUM ||
            isFiltered);
    const pendingRows = hasTools
        ? Math.min(skeletonRows ?? PENDING_ROWS, page.size)
        : (skeletonRows ?? PENDING_ROWS);
    const changeSorting = (next: SortingState) => {
        setSorting(next);
        showFirstPage();
        onSortingChange?.(next);
    };

    const readableRows = useMemo(
        () => rowsReadBy(columns, data),
        [columns, data],
    );
    const table = useTable({
        autoResetExpanded: false,
        autoResetPageIndex: false,
        columns: columns.map(withMissingLast),
        data: readableRows,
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
        onExpandedChange: setExpanded,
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
            expanded,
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

    const foundRows = table.getFilteredRowModel().rows;
    useEffect(() => {
        const ticked = Object.values(rowSelection).filter(Boolean).length;
        if (ticked === 0) return;
        const kept = foundRows.filter(({ id }) => rowSelection[id]);
        if (kept.length === ticked) return;
        setRowSelection(Object.fromEntries(kept.map(({ id }) => [id, true])));
        onRowSelectionChange?.(kept.map(({ original }) => original));
    }, [foundRows, onRowSelectionChange, rowSelection]);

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
    const clearFilters = () => {
        if (shownSearch?.value !== '') shownSearch?.onChange('');
        setColumnFilters([]);
        showFirstPage();
        onResetFilters?.();
    };
    const hasFilters =
        headerActions !== undefined &&
        (hasTools || areFiltersPermanent || kind !== DataTableKind.Records);
    const areFiltersFoldable = hasTools && !areFiltersPermanent;
    const hasMenu =
        (hasTools || (hasColumnsMenu && isAnyHidden(firstVisibility))) &&
        hideableColumnsOf(table).length >= COLUMNS_MENU_MINIMUM;
    const cardParts = cardPartsOf(table.getVisibleLeafColumns());
    const canClearInMessage =
        hasTools && isFiltered && headerActions !== undefined;
    const hasRowActions = columns.some(
        ({ meta }) => meta?.isRowActions === true,
    );

    return (
        <IsInDataTable value>
            <div
                className={cn(
                    'flex w-full min-w-0 scroll-mt-20 flex-col gap-3 lg:scroll-mt-6',
                    className,
                )}
                data-slot="data-table"
            >
                {(hasTools ||
                    hasFilters ||
                    hasMenu ||
                    toolbarEnd !== undefined) && (
                    <DataTableToolbar
                        areFiltersFoldable={areFiltersFoldable}
                        areFiltersFolded={areFiltersFolded}
                        columnsMenuPlace={columnsMenuPlace}
                        end={toolbarEnd}
                        filters={
                            hasFilters
                                ? renderDataTableSlot(headerActions, table)
                                : undefined
                        }
                        hasActiveFilter={
                            hasExternalFilters || columnFilters.length > 0
                        }
                        hasClearButton={
                            hasTools || onResetFilters !== undefined
                        }
                        hasColumnsMenu={hasMenu}
                        isFiltered={isFiltered}
                        onClearFilters={clearFilters}
                        onSort={changeSorting}
                        search={hasTools ? shownSearch : undefined}
                        searchLabel={
                            searchSubject === undefined
                                ? filterPlaceholder
                                : t(`searches.${searchSubject}`)
                        }
                        sort={sorting[0]}
                        table={table}
                    />
                )}
                <div
                    className={cn(
                        'group/table @container/table min-w-0 overflow-clip rounded-lg border border-line [--table-gutter:1rem] print:overflow-visible',
                        !hasRowActions && DATA_TABLE_EDGE_CLASS,
                    )}
                    data-more-left={edges.hasMoreLeft ? true : undefined}
                    data-more-right={edges.hasMoreRight ? true : undefined}
                    data-slot="data-table-frame"
                >
                    <Table
                        aria-busy={isLoading}
                        aria-label={ariaLabel}
                        aria-labelledby={labelledBy}
                        className={cn(
                            'whitespace-nowrap',
                            isCards && DATA_TABLE_CARD_CLASS.table,
                            tableClassName,
                        )}
                        containerClassName={
                            isWiderThanFrame ? undefined : 'overflow-clip'
                        }
                        containerProps={{
                            ...(!(
                                labelledBy === undefined &&
                                regionLabel === undefined
                            ) && {
                                'aria-label': regionLabel,
                                'aria-labelledby': labelledBy,
                                role: 'region',
                                tabIndex: 0,
                            }),
                            ref: scrollerReference,
                        }}
                    >
                        {caption === undefined ? null : (
                            <TableCaption className="sr-only">
                                {caption}
                            </TableCaption>
                        )}
                        <TableHeader
                            className={cn(
                                !isWiderThanFrame && DATA_TABLE_HEADER_CLASS,
                                isCards && DATA_TABLE_CARD_CLASS.header,
                            )}
                        >
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <DataTableHead
                                            header={header}
                                            isLead={
                                                header.column.id ===
                                                cardParts.leadId
                                            }
                                            isSortable={header.column.getCanSort()}
                                            key={header.id}
                                            sorted={header.column.getIsSorted()}
                                        />
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody
                            className={
                                isCards ? DATA_TABLE_CARD_CLASS.body : undefined
                            }
                            key={isLoading ? 'skeleton' : 'data'}
                        >
                            {isLoading ? (
                                Array.from(
                                    { length: pendingRows },
                                    (_, index) => (
                                        <DataTablePendingRow
                                            cardParts={cardParts}
                                            columns={table.getVisibleLeafColumns()}
                                            isCards={isCards}
                                            key={`skeleton-${index}`}
                                            rowIndex={index}
                                        />
                                    ),
                                )
                            ) : pageRows.length === 0 ? (
                                <TableRow className="hover:bg-transparent table-cards:block">
                                    <TableCell
                                        className="h-auto p-0! whitespace-normal table-cards:block"
                                        colSpan={colCount}
                                    >
                                        <div className="sticky left-0 flex min-h-28 w-[100cqw] flex-col items-center justify-center gap-3 px-(--table-gutter) py-6 *:data-[slot=empty]:justify-center *:data-[slot=empty]:text-center">
                                            {renderDataTableSlot(
                                                emptyState,
                                                table,
                                            ) ?? (
                                                <EmptyState
                                                    title={
                                                        emptyMessage ??
                                                        t(
                                                            isFiltered
                                                                ? 'noResults'
                                                                : 'empty',
                                                        )
                                                    }
                                                />
                                            )}
                                            {canClearInMessage && (
                                                <Button
                                                    className={cn(
                                                        !areFiltersFolded &&
                                                            'md:hidden',
                                                    )}
                                                    onClick={clearFilters}
                                                    type="button"
                                                    variant="outline"
                                                >
                                                    {t('clearFilters')}
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                pageRows.map((row) => (
                                    <DataTableBodyRow
                                        cardParts={cardParts}
                                        cells={row
                                            .getAllCells()
                                            .filter(
                                                ({ column }) =>
                                                    columnVisibility[
                                                        column.id
                                                    ] ?? true,
                                            )}
                                        className={rowClassName?.(row.original)}
                                        groupHeading={rowGroupHeading?.(
                                            row.original,
                                        )}
                                        isCards={isCards}
                                        isCurrent={
                                            isCurrentRow?.(row.original) ===
                                            true
                                        }
                                        isExpandable={row.getCanExpand()}
                                        isOpen={
                                            expanded === true ||
                                            expanded[row.id] === true
                                        }
                                        isSelected={
                                            rowSelection[row.id] === true
                                        }
                                        key={row.id}
                                        message={rowMessage?.(row.original)}
                                        note={rowNote?.(row.original)}
                                        onOpen={onRowOpen}
                                        onToggle={() =>
                                            setExpanded((open) => ({
                                                ...(open !== true && open),
                                                [row.id]:
                                                    open === true ||
                                                    open[row.id] !== true,
                                            }))
                                        }
                                        renderExpanded={renderExpanded}
                                        row={row}
                                    />
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
                {isLoading ? (
                    hasTools && <DataTablePendingPager />
                ) : serverPagination === undefined ? (
                    hasTools && (
                        <DataTableClientPagination
                            onPageSizeChange={(size) =>
                                setPage({ index: 0, size })
                            }
                            table={table}
                        />
                    )
                ) : (
                    <DataTableServerPaginationControls
                        isShown={hasTools || serverPagination.pageIndex > 0}
                        pagination={serverPagination}
                        rowCount={pageRows.length}
                    />
                )}
            </div>
        </IsInDataTable>
    );
}

function isAnyHidden(visibility: ColumnVisibilityState): boolean {
    return Object.values(visibility).includes(false);
}

function renderDataTableSlot<TData extends RowData>(
    slot: DataTableSlot<TData> | undefined,
    table: ReactTable<typeof dataTableFeatures, TData>,
): React.ReactNode {
    return typeof slot === 'function' ? slot(table) : slot;
}

function rowsReadBy<TData extends RowData>(
    columns: readonly DataTableColumn<TData>[],
    data: TData[],
): TData[] {
    return columns.some((column) => 'accessorFn' in column) ? [...data] : data;
}

function serverTotalOf(
    { hasNextPage, pageIndex, pageSize, totalCount }: DataTableServerPagination,
    rowCount: number,
): number {
    return (
        totalCount ?? (hasNextPage ? Infinity : pageIndex * pageSize + rowCount)
    );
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

export { dataTableExpanderColumn } from '~/components/ui/data-table-cells';
export {
    DataTableAlign,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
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
    DataTableSubject,
    hasActiveTableFilter,
} from '~/components/ui/data-table.features';
