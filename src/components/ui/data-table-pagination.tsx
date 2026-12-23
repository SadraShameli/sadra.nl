'use client';

import { type ReactTable, type RowData } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import {
    type dataTableFeatures,
    type DataTableServerPagination,
} from '~/components/ui/data-table.features';
import { useText } from '~/lib/i18n/useText';

export function DataTableClientPagination<TData extends RowData>({
    table,
}: {
    table: ReactTable<typeof dataTableFeatures, TData>;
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
        <DataTablePaginationFooter
            canNext={table.getCanNextPage()}
            canPrevious={table.getCanPreviousPage()}
            label={label}
            onNext={() => table.nextPage()}
            onPrevious={() => table.previousPage()}
        />
    );
}

export function DataTableServerPaginationControls({
    pagination,
    rowCount,
}: {
    pagination: DataTableServerPagination;
    rowCount: number;
}) {
    const {
        hasNextPage,
        isPending = false,
        onPageIndexChange,
        pageIndex,
        pageSize,
        totalCount,
    } = pagination;
    const offset = pageIndex * pageSize;
    const label = usePageRangeLabel(offset + 1, offset + rowCount, totalCount);
    return (
        <DataTablePaginationFooter
            canNext={hasNextPage && !isPending}
            canPrevious={pageIndex > 0 && !isPending}
            label={label}
            onNext={() => onPageIndexChange(pageIndex + 1)}
            onPrevious={() => onPageIndexChange(Math.max(0, pageIndex - 1))}
        />
    );
}

function DataTablePaginationFooter({
    canNext,
    canPrevious,
    label,
    onNext,
    onPrevious,
}: {
    readonly canNext: boolean;
    readonly canPrevious: boolean;
    readonly label: string;
    readonly onNext: () => void;
    readonly onPrevious: () => void;
}) {
    const t = useTranslations('common.actions');
    return (
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="tabular-nums">{label}</span>
            <div className="flex gap-2">
                <Button
                    disabled={!canPrevious}
                    onClick={onPrevious}
                    size="sm"
                    variant="outline"
                >
                    {t('previous')}
                </Button>
                <Button
                    disabled={!canNext}
                    onClick={onNext}
                    size="sm"
                    variant="outline"
                >
                    {t('next')}
                </Button>
            </div>
        </div>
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
