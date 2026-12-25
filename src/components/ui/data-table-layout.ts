import { type RowData } from '@tanstack/react-table';

import {
    columnNameOf,
    DataTableAlign,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table.features';

const DEFAULT_MAIN_CARD_COLUMNS = 3;
const FEWEST_FOLDED_COLUMNS = 2;
const LONGEST_UNWRAPPED_TEXT = 24;
const LONGEST_VALUE_BESIDE_LABEL = 40;
const LONGEST_UNWRAPPED_HEADING = 16;

export const DATA_TABLE_CARD_CLASS = {
    actionsCell:
        'table-cards:absolute table-cards:top-2 table-cards:right-(--table-gutter) table-cards:h-auto table-cards:bg-transparent table-cards:w-auto! table-cards:p-0!',
    body: 'table-cards:flex table-cards:flex-col',
    foldedCell: 'not-print:table-cards:hidden!',
    fullRow: 'table-cards:block',
    fullRowCell: 'table-cards:block table-cards:h-auto',
    header: 'table-cards:hidden',
    hidden: 'table-cards:hidden',
    labelledCell:
        'table-cards:flex table-cards:h-auto table-cards:items-baseline table-cards:justify-between table-cards:gap-4 table-cards:p-0! table-cards:text-right table-cards:before:max-w-1/2 table-cards:before:shrink-0 table-cards:before:text-left table-cards:before:text-sm table-cards:before:text-muted-foreground table-cards:before:content-[attr(data-label)] table-cards:has-[>div:empty]:hidden table-cards:has-[>div>[data-slot=missing-value]:only-child]:hidden table-cards:has-[>div>:only-child>[data-slot=missing-value]:only-child]:hidden table-cards:[&>*]:min-w-0',
    longCell:
        'table-cards:block table-cards:h-auto table-cards:p-0! table-cards:text-left table-cards:before:block table-cards:before:text-sm table-cards:before:text-muted-foreground table-cards:before:content-[attr(data-label)] table-cards:has-[>div:empty]:hidden table-cards:has-[>div>[data-slot=missing-value]:only-child]:hidden table-cards:has-[>div>:only-child>[data-slot=missing-value]:only-child]:hidden',
    plainCell:
        'table-cards:block table-cards:h-auto table-cards:min-w-0 table-cards:p-0! table-cards:text-left',
    row: 'table-cards:relative table-cards:flex table-cards:flex-col table-cards:gap-1.5 table-cards:px-(--table-gutter) table-cards:py-3',
    rowHeaderCell:
        'table-cards:order-first table-cards:block table-cards:h-auto table-cards:p-0! table-cards:pr-10! table-cards:text-left table-cards:font-medium table-cards:text-ink',
    rowHeaderCellBesideTwo:
        'table-cards:in-[tr:has([data-row-actions]_:is(button,span))]:pr-20!',
    table: 'table-cards:block table-cards:min-w-0 table-cards:whitespace-normal',
} as const;

export const DATA_TABLE_EDGE_CLASS =
    'relative data-more-right:after:pointer-events-none data-more-right:after:absolute data-more-right:after:inset-y-0 data-more-right:after:right-0 data-more-right:after:z-3 data-more-right:after:w-8 data-more-right:after:bg-linear-to-l data-more-right:after:from-surface data-more-right:after:to-transparent print:after:hidden';

export const DATA_TABLE_HEADER_CLASS =
    'sticky top-14 z-5 lg:-top-6 [&_th]:shadow-[inset_0_-1px_0_var(--line)] print:static in-[[role=dialog]]:top-0';

export const DATA_TABLE_FIXED_CLASS = {
    actions:
        'sticky right-0 z-2 w-px bg-(--table-row) print:static group-data-more-right/table:before:pointer-events-none group-data-more-right/table:before:absolute group-data-more-right/table:before:inset-y-0 group-data-more-right/table:before:right-full group-data-more-right/table:before:w-6 group-data-more-right/table:before:bg-linear-to-l group-data-more-right/table:before:from-(--table-row) group-data-more-right/table:before:to-transparent print:before:hidden table-cards:before:hidden',
    lead: 'sticky left-0 z-2 bg-(--table-row) print:static group-data-more-left/table:after:pointer-events-none group-data-more-left/table:after:absolute group-data-more-left/table:after:inset-y-0 group-data-more-left/table:after:left-full group-data-more-left/table:after:w-6 group-data-more-left/table:after:bg-linear-to-r group-data-more-left/table:after:from-(--table-row) group-data-more-left/table:after:to-transparent print:after:hidden',
    leadInCards: 'table-cards:static table-cards:after:hidden',
} as const;

export const DATA_TABLE_ROW_TONE_CLASS =
    'bg-(--table-row) [--table-row:var(--surface)] hover:bg-(--table-row) hover:[--table-row:var(--surface-muted)] data-[state=selected]:bg-(--table-row) data-[state=selected]:[--table-row:var(--surface-high)] data-[current=true]:[--table-row:color-mix(in_srgb,var(--primary)_5%,var(--surface))]';

export interface DataTableCardParts {
    readonly detailIds: ReadonlySet<string>;
    readonly leadId: string | undefined;
}

interface PlacedColumn<TData extends RowData> {
    readonly columnDef: DataTableColumn<TData>;
    readonly id: string;
}

export function cardPartsOf<TData extends RowData>(
    columns: readonly PlacedColumn<TData>[],
): DataTableCardParts {
    const lead =
        columns.find(({ columnDef }) => columnDef.meta?.isRowHeader === true) ??
        columns.find(
            ({ columnDef }) =>
                columnDef.meta?.isRowActions !== true &&
                columnNameOf(columnDef) !== undefined,
        );
    const values = columns.filter(
        (column) =>
            column !== lead &&
            column.columnDef.meta?.isRowActions !== true &&
            column.columnDef.meta?.isHiddenInCards !== true &&
            columnNameOf(column.columnDef) !== undefined,
    );
    const withPriority = (priority: DataTableCardPriority) =>
        values.filter(
            ({ columnDef }) => columnDef.meta?.cardPriority === priority,
        );
    const chosen = withPriority(DataTableCardPriority.Main);
    const named = withPriority(DataTableCardPriority.Detail);
    const main =
        chosen.length > 0
            ? chosen
            : values
                  .filter((column) => !named.includes(column))
                  .slice(0, DEFAULT_MAIN_CARD_COLUMNS);
    const details = values.filter((column) => !main.includes(column));
    const isWorthFolding =
        chosen.length + named.length > 0 ||
        details.length >= FEWEST_FOLDED_COLUMNS;
    return {
        detailIds: new Set(isWorthFolding ? details.map(({ id }) => id) : []),
        leadId: lead?.id,
    };
}

export function cellTextClassOf<TData extends RowData>(
    column: DataTableColumn<TData>,
    value: unknown,
): string | undefined {
    const { meta } = column;
    if (meta?.isRowActions === true) return '-mr-2';
    if (isUnwrapped(column)) return 'whitespace-nowrap';
    const isLong =
        meta?.isLongText === true ||
        (typeof value === 'string' && value.length > LONGEST_UNWRAPPED_TEXT);
    return isLong
        ? 'min-w-40 wrap-anywhere whitespace-normal table-cards:min-w-0'
        : 'table-cards:wrap-anywhere';
}

export function headingClassOf(heading: string | undefined): string {
    return heading !== undefined && heading.length > LONGEST_UNWRAPPED_HEADING
        ? 'min-w-28 whitespace-normal'
        : 'whitespace-nowrap';
}

export function isLongInCards<TData extends RowData>(
    column: DataTableColumn<TData>,
    value: unknown,
): boolean {
    if (isUnwrapped(column) || column.meta?.isLongText === false) return false;
    return typeof value === 'string'
        ? value.length > LONGEST_VALUE_BESIDE_LABEL
        : column.meta?.isLongText === true;
}

export function isNumberColumn<TData extends RowData>({
    meta,
}: DataTableColumn<TData>): boolean {
    return (
        meta?.kind === DataTableColumnKind.Number ||
        (meta?.align === DataTableAlign.End && meta.isRowActions !== true)
    );
}

function isUnwrapped<TData extends RowData>(
    column: DataTableColumn<TData>,
): boolean {
    return (
        column.meta?.kind === DataTableColumnKind.Date || isNumberColumn(column)
    );
}
