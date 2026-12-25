'use client';

import { flexRender, type Header, type RowData } from '@tanstack/react-table';
import {
    ArrowDown,
    ArrowUp,
    ChevronDown,
    ChevronRight,
    ChevronsUpDown,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

import {
    cellTextClassOf,
    DATA_TABLE_CARD_CLASS,
    DATA_TABLE_FIXED_CLASS,
    type DataTableCardParts,
    headingClassOf,
    isLongInCards,
    isNumberColumn,
} from '~/components/ui/data-table-layout';
import {
    columnNameOf,
    DATA_TABLE_ALIGN_CLASS_NAME,
    DataTableAlign,
    type DataTableColumn,
    type DataTableColumnMeta,
    type dataTableFeatures,
} from '~/components/ui/data-table.features';
import { SkeletonText } from '~/components/ui/skeleton';
import { TableCell, TableHead } from '~/components/ui/table';
import { cn } from '~/lib/utilities';

const ARIA_SORT = {
    asc: 'ascending',
    desc: 'descending',
    none: 'none',
} as const;

export function CardToggle({
    isBesideActions,
    isOpen,
    onToggle,
}: {
    readonly isBesideActions: boolean;
    readonly isOpen: boolean;
    readonly onToggle: () => void;
}) {
    const t = useTranslations('common.table');
    return (
        <button
            aria-expanded={isOpen}
            aria-label={t(isOpen ? 'hideDetails' : 'showDetails')}
            className={cn(
                'absolute top-2 z-1 -mr-2 hidden size-8 items-center justify-center text-muted-foreground transition-colors before:absolute before:-inset-1 hover:text-ink table-cards:flex print:hidden!',
                isBesideActions
                    ? 'right-[calc(var(--table-gutter)+2.5rem)] in-[tr:not(:has([data-row-actions]_:is(button,span)))]:right-(--table-gutter)'
                    : 'right-(--table-gutter)',
            )}
            data-slot="card-toggle"
            onClick={onToggle}
            type="button"
        >
            <ChevronDown
                aria-hidden
                className={cn(
                    'size-4 transition-transform',
                    isOpen && 'rotate-180',
                )}
            />
        </button>
    );
}

export function cellClassOf<TData extends RowData>({
    cardParts,
    column,
    id,
    isCards,
    isOpen,
    value,
}: {
    readonly cardParts: DataTableCardParts;
    readonly column: DataTableColumn<TData>;
    readonly id: string;
    readonly isCards: boolean;
    readonly isOpen: boolean;
    readonly value: unknown;
}): string {
    const align = alignOf(column);
    const isLead = id === cardParts.leadId;
    return cn(
        align && DATA_TABLE_ALIGN_CLASS_NAME[align],
        isLead && DATA_TABLE_FIXED_CLASS.lead,
        column.meta?.isRowActions === true && DATA_TABLE_FIXED_CLASS.actions,
        isCards && [
            isLead && DATA_TABLE_FIXED_CLASS.leadInCards,
            isLead
                ? DATA_TABLE_CARD_CLASS.rowHeaderCell
                : cardCellClassOf(column, value),
            !isOpen &&
                cardParts.detailIds.has(id) &&
                DATA_TABLE_CARD_CLASS.foldedCell,
        ],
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
        meta: { isHeaderHidden: true, isHiddenInCards: true },
    };
}

export function DataTableHead<TData extends RowData>({
    header,
    isLead,
    isSortable,
    sorted,
}: {
    readonly header: Header<typeof dataTableFeatures, TData>;
    readonly isLead: boolean;
    readonly isSortable: boolean;
    readonly sorted: 'asc' | 'desc' | false;
}) {
    const { column } = header;
    const { isHeaderHidden, isRowActions, label } = column.columnDef.meta ?? {};
    const align = alignOf(column.columnDef);
    const title =
        label ?? flexRender(column.columnDef.header, header.getContext());
    const headingClass = headingClassOf(columnNameOf(column.columnDef));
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
            className={cn(
                '[--table-row:var(--muted)]',
                align && DATA_TABLE_ALIGN_CLASS_NAME[align],
                isLead && DATA_TABLE_FIXED_CLASS.lead,
                isRowActions === true && DATA_TABLE_FIXED_CLASS.actions,
            )}
            scope="col"
        >
            {header.isPlaceholder ? null : isSortable ? (
                <button
                    className={cn(
                        '-mx-2 inline-flex min-h-7 items-center gap-1.5 rounded-md px-2 py-0.5 transition-colors hover:bg-surface-high hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        headingClass,
                        sorted !== false && 'text-ink',
                        align === DataTableAlign.End
                            ? '-mr-5 gap-0.5 pr-1 text-right in-[th:last-child]:-mr-4 in-[th:last-child]:pr-0'
                            : 'text-left',
                    )}
                    onClick={column.getToggleSortingHandler()}
                    type="button"
                >
                    {title}
                    <Icon
                        aria-hidden
                        className={cn(
                            'size-3.5 shrink-0',
                            sorted === false && 'opacity-40',
                        )}
                    />
                </button>
            ) : isHeaderHidden === true ? (
                <span className="sr-only">{title}</span>
            ) : isRowActions === true ? (
                title
            ) : (
                <div className={cn('py-1.5', headingClass)}>{title}</div>
            )}
        </TableHead>
    );
}

export function DataTableLoadingCell<TData extends RowData>({
    cardParts,
    column,
    id,
    isCards,
    rowIndex,
}: {
    readonly cardParts: DataTableCardParts;
    readonly column: DataTableColumn<TData>;
    readonly id: string;
    readonly isCards: boolean;
    readonly rowIndex: number;
}) {
    return (
        <TableCell
            className={cellClassOf({
                cardParts,
                column,
                id,
                isCards,
                isOpen: false,
                value: undefined,
            })}
            data-label={
                isCards ? phoneLabelOf(column, id, cardParts) : undefined
            }
        >
            <div className={cellTextClassOf(column, undefined)}>
                {column.meta?.pending?.(rowIndex) ?? (
                    <DataTableLoadingValue meta={column.meta} />
                )}
            </div>
        </TableCell>
    );
}

export function phoneLabelOf<TData extends RowData>(
    column: DataTableColumn<TData>,
    id: string,
    { leadId }: DataTableCardParts,
): string | undefined {
    return id === leadId || column.meta?.isRowActions === true
        ? undefined
        : columnNameOf(column);
}

function alignOf<TData extends RowData>(
    column: DataTableColumn<TData>,
): DataTableAlign | undefined {
    return isNumberColumn(column) ? DataTableAlign.End : column.meta?.align;
}

function cardCellClassOf<TData extends RowData>(
    column: DataTableColumn<TData>,
    value: unknown,
): string {
    const { meta } = column;
    if (meta?.isHiddenInCards === true) return DATA_TABLE_CARD_CLASS.hidden;
    if (meta?.isRowActions === true) return DATA_TABLE_CARD_CLASS.actionsCell;
    if (columnNameOf(column) === undefined)
        return DATA_TABLE_CARD_CLASS.plainCell;
    return isLongInCards(column, value)
        ? DATA_TABLE_CARD_CLASS.longCell
        : DATA_TABLE_CARD_CLASS.labelledCell;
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
            className="-mr-3 flex size-6 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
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
