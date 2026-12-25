'use client';

import { type RowData } from '@tanstack/react-table';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import {
    DATA_TABLE_PAGE_SIZES,
    DATA_TABLE_SMALLEST_PAGE_SIZE,
} from '~/components/ui/data-table-page-size';
import {
    type DataTableInstance,
    type DataTableServerPagination,
} from '~/components/ui/data-table.features';
import {
    Pagination,
    PaginationContent,
    PaginationItem,
} from '~/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

const SHOWN_PAGES = 5;
const PAGES_BEFORE_CURRENT = 2;
const PAGER_CLASS =
    'flex min-h-10 items-center gap-4 text-sm text-muted-foreground md:min-h-8';
const PAGE_BUTTON_CLASS = 'max-md:size-10';

interface PagerProperties {
    readonly hasNextPage: boolean;
    readonly isEmpty: boolean;
    readonly isPending?: boolean;
    readonly label: string;
    readonly onPageIndexChange: (pageIndex: number) => void;
    readonly onPageSizeChange?: (pageSize: number) => void;
    readonly pageCount: number;
    readonly pageIndex: number;
    readonly pageSize: number;
}

export function DataTableClientPagination<TData extends RowData>({
    onPageSizeChange,
    table,
}: {
    readonly onPageSizeChange: (pageSize: number) => void;
    readonly table: DataTableInstance<TData>;
}) {
    const { pageIndex, pageSize } = table.state.pagination;
    const total = table.getRowCount();
    const first = pageIndex * pageSize + 1;
    const label = usePageRangeLabel(
        first,
        Math.min(total, first + pageSize - 1),
        total,
    );
    return (
        <DataTablePager
            hasNextPage={table.getCanNextPage()}
            isEmpty={total === 0}
            label={label}
            onPageIndexChange={(next) => table.setPageIndex(next)}
            onPageSizeChange={
                table.getCoreRowModel().rows.length >
                DATA_TABLE_SMALLEST_PAGE_SIZE
                    ? onPageSizeChange
                    : undefined
            }
            pageCount={table.getPageCount()}
            pageIndex={pageIndex}
            pageSize={pageSize}
        />
    );
}

export function DataTablePendingPager() {
    return (
        <div aria-hidden className={PAGER_CLASS} data-slot="data-table-pager">
            <SkeletonText />
        </div>
    );
}

export function DataTableServerPaginationControls({
    isShown = true,
    pagination,
    rowCount,
}: {
    readonly isShown?: boolean;
    readonly pagination: DataTableServerPagination;
    readonly rowCount: number;
}) {
    const { hasNextPage, pageIndex, pageSize, totalCount, ...rest } =
        pagination;
    const offset = pageIndex * pageSize;
    const label = usePageRangeLabel(offset + 1, offset + rowCount, totalCount);
    if (!isShown) return null;
    return (
        <DataTablePager
            {...rest}
            hasNextPage={hasNextPage}
            isEmpty={rowCount === 0}
            label={label}
            pageCount={
                totalCount === undefined
                    ? pageIndex + 1 + Number(hasNextPage)
                    : Math.ceil(totalCount / pageSize)
            }
            pageIndex={pageIndex}
            pageSize={pageSize}
        />
    );
}

function DataTablePager({
    hasNextPage,
    isEmpty,
    isPending = false,
    label,
    onPageIndexChange,
    onPageSizeChange,
    pageCount,
    pageIndex,
    pageSize,
}: PagerProperties) {
    const t = useTranslations('common');
    if (isEmpty && pageIndex === 0) {
        return (
            <span className="sr-only" role="status">
                {label}
            </span>
        );
    }
    return (
        <div className={PAGER_CLASS} data-slot="data-table-pager">
            <span
                aria-live="polite"
                className="mr-auto whitespace-nowrap tabular-nums"
            >
                {label}
            </span>
            {onPageSizeChange !== undefined && (
                <div className="flex items-center gap-2 whitespace-nowrap max-md:hidden">
                    <span>{t('table.pageSize')}</span>
                    <Select
                        onValueChange={(size) => onPageSizeChange(Number(size))}
                        value={String(pageSize)}
                    >
                        <SelectTrigger
                            aria-label={t('table.pageSize')}
                            className="w-auto gap-2 px-2.5 text-ink"
                            size="sm"
                        >
                            <SelectValue>{pageSize}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {DATA_TABLE_PAGE_SIZES.map((size) => (
                                <SelectItem key={size} value={String(size)}>
                                    {size}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}
            {pageCount > 1 && (
                <Pagination className="mx-0 w-auto shrink-0">
                    <PaginationContent>
                        <PaginationItem>
                            <Button
                                aria-label={t('pagination.previous')}
                                className={PAGE_BUTTON_CLASS}
                                disabled={pageIndex === 0 || isPending}
                                onClick={() => onPageIndexChange(pageIndex - 1)}
                                size="icon-sm"
                                type="button"
                                variant="outline"
                            >
                                <ChevronLeft aria-hidden />
                            </Button>
                        </PaginationItem>
                        {shownPagesOf(pageIndex, pageCount).map((page) => (
                            <PaginationItem
                                className={cn(
                                    page !== pageIndex && 'max-md:hidden',
                                )}
                                key={page}
                            >
                                <Button
                                    aria-current={
                                        page === pageIndex ? 'page' : undefined
                                    }
                                    aria-label={t('pagination.page', {
                                        page: String(page + 1),
                                    })}
                                    className="font-normal text-muted-foreground tabular-nums aria-[current=page]:bg-surface-high aria-[current=page]:font-medium aria-[current=page]:text-ink max-md:size-10"
                                    disabled={isPending && page !== pageIndex}
                                    onClick={() => {
                                        if (page !== pageIndex)
                                            onPageIndexChange(page);
                                    }}
                                    size="icon-sm"
                                    type="button"
                                    variant="ghost"
                                >
                                    {page + 1}
                                </Button>
                            </PaginationItem>
                        ))}
                        <PaginationItem>
                            <Button
                                aria-label={t('pagination.next')}
                                className={PAGE_BUTTON_CLASS}
                                disabled={!hasNextPage || isPending}
                                onClick={() => onPageIndexChange(pageIndex + 1)}
                                size="icon-sm"
                                type="button"
                                variant="outline"
                            >
                                <ChevronRight aria-hidden />
                            </Button>
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            )}
        </div>
    );
}

function shownPagesOf(pageIndex: number, pageCount: number): readonly number[] {
    const first = Math.max(
        0,
        Math.min(pageIndex - PAGES_BEFORE_CURRENT, pageCount - SHOWN_PAGES),
    );
    return Array.from(
        { length: Math.min(SHOWN_PAGES, pageCount) },
        (_, index) => first + index,
    );
}

function usePageRangeLabel(
    first: number,
    last: number,
    total?: number,
): string {
    const { format, t } = useText('common.table');
    if (last < first) return t('noResults');
    const range = { first: format.count(first), last: format.count(last) };
    return total === undefined
        ? t('range', range)
        : t('rangeOfTotal', { ...range, total: format.count(total) });
}
