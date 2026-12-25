'use client';

import { type RowData } from '@tanstack/react-table';
import { type MouseEvent, type ReactNode } from 'react';

import {
    CardToggle,
    cellClassOf,
    DataTableLoadingCell,
    phoneLabelOf,
} from '~/components/ui/data-table-cells';
import {
    cellTextClassOf,
    DATA_TABLE_CARD_CLASS,
    DATA_TABLE_ROW_TONE_CLASS,
    type DataTableCardParts,
} from '~/components/ui/data-table-layout';
import {
    type DataTableColumn,
    type DataTableRow,
} from '~/components/ui/data-table.features';
import {
    TableCell,
    TableGroupHeader,
    TableRow,
    TableRowHeader,
} from '~/components/ui/table';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { cn } from '~/lib/utilities';

const CURRENT_ROW_CLASS =
    'data-[current=true]:font-medium data-[current=true]:text-foreground data-[current=true]:[&>th]:font-medium';

const OPENABLE_ROW_CLASS =
    'has-[[data-lead]_a[href]]:cursor-pointer has-[[data-row-open]]:cursor-pointer';

const INTERACTIVE_SELECTOR =
    'a, button, input, label, select, textarea, [role="button"], [role="checkbox"], [role="switch"]';

const ROW_LINK_SELECTOR = '[data-row-open], [data-lead] a[href]';

const CARD_TOGGLE_SELECTOR = '[data-slot="card-toggle"]';

interface BodyRowProperties<TData extends RowData> {
    readonly cardParts: DataTableCardParts;
    readonly cells: ReturnType<DataTableRow<TData>['getVisibleCells']>;
    readonly className: string | undefined;
    readonly groupHeading: ReactNode;
    readonly isCards: boolean;
    readonly isCurrent: boolean;
    readonly isExpandable: boolean;
    readonly isOpen: boolean;
    readonly isSelected: boolean;
    readonly message: ReactNode;
    readonly note: ReactNode;
    readonly onOpen: ((row: TData) => void) | undefined;
    readonly onToggle: () => void;
    readonly renderExpanded:
        ((row: DataTableRow<TData>) => ReactNode) | undefined;
    readonly row: DataTableRow<TData>;
}

export function DataTableBodyRow<TData extends RowData>({
    cardParts,
    cells,
    className,
    groupHeading,
    isCards,
    isCurrent,
    isExpandable,
    isOpen,
    isSelected,
    message,
    note,
    onOpen,
    onToggle,
    renderExpanded,
    row,
}: BodyRowProperties<TData>) {
    if (groupHeading !== undefined && groupHeading !== null) {
        return (
            <TableRow
                className={cn(
                    'border-t bg-muted/30 hover:bg-muted/30',
                    isCards && DATA_TABLE_CARD_CLASS.fullRow,
                )}
            >
                <TableGroupHeader
                    className={
                        isCards
                            ? cn(
                                  DATA_TABLE_CARD_CLASS.fullRowCell,
                                  'table-cards:px-(--table-gutter)',
                              )
                            : undefined
                    }
                    colSpan={cells.length}
                >
                    {groupHeading}
                </TableGroupHeader>
            </TableRow>
        );
    }
    const hasNote = note !== undefined && note !== null;
    const cellsBeforeLead = Math.max(
        cells.findIndex(({ column }) => column.id === cardParts.leadId),
        0,
    );
    const hasMessage = message !== undefined && message !== null;
    const shownCells = hasMessage
        ? cells.filter(({ column }) => column.id === cardParts.leadId)
        : cells;
    const hasExpansion = renderExpanded !== undefined && isExpandable;
    const hasCardToggle =
        isCards &&
        !hasMessage &&
        (cardParts.detailIds.size > 0 || hasExpansion);
    const hasActions = cells.some(
        ({ column }) => column.columnDef.meta?.isRowActions === true,
    );
    return (
        <>
            <TableRow
                aria-current={isCurrent ? 'true' : undefined}
                className={cn(
                    DATA_TABLE_ROW_TONE_CLASS,
                    CURRENT_ROW_CLASS,
                    OPENABLE_ROW_CLASS,
                    isCards && DATA_TABLE_CARD_CLASS.row,
                    hasNote && 'border-b-0 table-cards:pb-1.5',
                    className,
                )}
                data-current={isCurrent ? true : undefined}
                data-state={isSelected ? 'selected' : undefined}
                onClick={openClickedRow}
            >
                {shownCells.map((cell) => {
                    const { columnDef, id } = cell.column;
                    const isLead = id === cardParts.leadId;
                    const value = cell.getValue();
                    const isShortened = columnDef.meta?.isShortened === true;
                    const rendered = (
                        <DataTableCellContent
                            context={cell.getContext()}
                            render={columnDef.cell}
                        />
                    );
                    const content = isShortened ? (
                        <ShortenedText isOpen={isOpen} text={value}>
                            {rendered}
                        </ShortenedText>
                    ) : (
                        rendered
                    );
                    const CellTag =
                        columnDef.meta?.isRowHeader === true
                            ? TableRowHeader
                            : TableCell;
                    return (
                        <CellTag
                            className={cn(
                                cellClassOf({
                                    cardParts,
                                    column: columnDef,
                                    id,
                                    isCards,
                                    isOpen,
                                    value,
                                }),
                                isLead &&
                                    hasActions &&
                                    hasCardToggle &&
                                    DATA_TABLE_CARD_CLASS.rowHeaderCellBesideTwo,
                            )}
                            data-label={
                                isCards
                                    ? phoneLabelOf(columnDef, id, cardParts)
                                    : undefined
                            }
                            data-lead={isLead ? true : undefined}
                            data-row-actions={
                                columnDef.meta?.isRowActions === true
                                    ? true
                                    : undefined
                            }
                            key={cell.id}
                        >
                            <div className={cellTextClassOf(columnDef, value)}>
                                {isLead && onOpen !== undefined ? (
                                    <button
                                        className="cursor-pointer rounded-sm text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                        data-row-open
                                        onClick={() => onOpen(row.original)}
                                        type="button"
                                    >
                                        {content}
                                    </button>
                                ) : (
                                    content
                                )}
                            </div>
                            {isLead && hasCardToggle && (
                                <CardToggle
                                    isBesideActions={hasActions}
                                    isOpen={isOpen}
                                    onToggle={onToggle}
                                />
                            )}
                        </CellTag>
                    );
                })}
                {shownCells.length < cells.length && (
                    <TableCell
                        className={cn(
                            'whitespace-normal',
                            isCards && DATA_TABLE_CARD_CLASS.plainCell,
                        )}
                        colSpan={cells.length - shownCells.length}
                    >
                        {message}
                    </TableCell>
                )}
            </TableRow>
            {hasNote && (
                <TableRow
                    className={cn(
                        'hover:bg-transparent',
                        isCards && DATA_TABLE_CARD_CLASS.fullRow,
                    )}
                    data-slot="row-note"
                >
                    {cellsBeforeLead > 0 && (
                        <TableCell
                            className={cn(
                                'h-auto p-0',
                                isCards && DATA_TABLE_CARD_CLASS.hidden,
                            )}
                            colSpan={cellsBeforeLead}
                        />
                    )}
                    <TableCell
                        className={cn(
                            'h-auto pt-0 whitespace-normal',
                            isCards &&
                                cn(
                                    DATA_TABLE_CARD_CLASS.fullRowCell,
                                    'table-cards:px-(--table-gutter)',
                                ),
                        )}
                        colSpan={cells.length - cellsBeforeLead}
                    >
                        <div className="w-0 min-w-full wrap-anywhere">
                            {note}
                        </div>
                    </TableCell>
                </TableRow>
            )}
            {hasExpansion && isOpen && (
                <TableRow
                    className={cn(
                        'hover:bg-transparent',
                        isCards && DATA_TABLE_CARD_CLASS.fullRow,
                    )}
                >
                    <TableCell
                        className={cn(
                            'p-0',
                            isCards && DATA_TABLE_CARD_CLASS.fullRowCell,
                        )}
                        colSpan={cells.length}
                    >
                        {renderExpanded(row)}
                    </TableCell>
                </TableRow>
            )}
        </>
    );
}

export function DataTablePendingRow<TData extends RowData>({
    cardParts,
    columns,
    isCards,
    rowIndex,
}: {
    readonly cardParts: DataTableCardParts;
    readonly columns: readonly {
        readonly columnDef: DataTableColumn<TData>;
        readonly id: string;
    }[];
    readonly isCards: boolean;
    readonly rowIndex: number;
}) {
    return (
        <TableRow
            className={cn(
                DATA_TABLE_ROW_TONE_CLASS,
                isCards && DATA_TABLE_CARD_CLASS.row,
            )}
        >
            {columns.map(({ columnDef, id }) => (
                <DataTableLoadingCell
                    cardParts={cardParts}
                    column={columnDef}
                    id={id}
                    isCards={isCards}
                    key={id}
                    rowIndex={rowIndex}
                />
            ))}
        </TableRow>
    );
}

function DataTableCellContent<TContext>({
    context,
    render,
}: {
    readonly context: TContext;
    readonly render: ((context: TContext) => ReactNode) | ReactNode | undefined;
}) {
    return typeof render === 'function' ? render(context) : render;
}

function openClickedRow(event: MouseEvent<HTMLTableRowElement>): void {
    const row = event.currentTarget;
    const { target } = event;
    if (
        !(target instanceof Element) ||
        !row.contains(target) ||
        target.closest(INTERACTIVE_SELECTOR) !== null ||
        window.getSelection()?.isCollapsed === false
    )
        return;
    const link = row.querySelector(ROW_LINK_SELECTOR);
    if (link !== null) {
        link.dispatchEvent(
            new window.MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                ctrlKey: event.ctrlKey,
                metaKey: event.metaKey,
                shiftKey: event.shiftKey,
            }),
        );
        return;
    }
    const toggle = row.querySelector<HTMLElement>(CARD_TOGGLE_SELECTOR);
    if (toggle !== null && toggle.getClientRects().length > 0) toggle.click();
}

function ShortenedText({
    children,
    isOpen,
    text,
}: {
    readonly children: ReactNode;
    readonly isOpen: boolean;
    readonly text: unknown;
}) {
    const shortened = (
        <div
            className={cn(
                'line-clamp-2',
                isOpen && 'table-cards:line-clamp-none',
            )}
        >
            {children}
        </div>
    );
    if (typeof text !== 'string' || text === '') return shortened;
    return (
        <Tooltip>
            <TooltipTrigger asChild>{shortened}</TooltipTrigger>
            <TooltipContent className="max-w-96 whitespace-normal">
                {text}
            </TooltipContent>
        </Tooltip>
    );
}
