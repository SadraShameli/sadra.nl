import type * as React from 'react';

import { cn } from '~/lib/utilities';

type TableContainerProperties = Pick<
    React.ComponentProps<'div'>,
    'aria-label' | 'aria-labelledby' | 'ref' | 'role' | 'tabIndex'
>;

const FIXED_FIRST_COLUMN_CLASS =
    '[&_tr>*:first-child]:sticky [&_tr>*:first-child]:left-0 [&_tr>*:first-child]:z-2 [&_tr>*:first-child]:bg-surface [&_tbody_tr:hover>*:first-child]:bg-muted [&_thead_tr>*:first-child]:bg-muted print:[&_tr>*:first-child]:static';

function Table({
    className,
    containerClassName,
    containerProps,
    isFirstColumnFixed = false,
    ...properties
}: React.ComponentProps<'table'> & {
    readonly containerClassName?: string;
    readonly containerProps?: TableContainerProperties;
    readonly isFirstColumnFixed?: boolean;
}) {
    return (
        <div
            className={cn('relative w-full overflow-auto', containerClassName)}
            data-slot="table-container"
            {...containerProps}
        >
            <table
                className={cn(
                    'w-full caption-bottom text-sm',
                    isFirstColumnFixed && FIXED_FIRST_COLUMN_CLASS,
                    className,
                )}
                data-slot="table"
                {...properties}
            />
        </div>
    );
}

function TableBody({
    className,
    ...properties
}: React.ComponentProps<'tbody'>) {
    return (
        <tbody
            className={cn('[&_tr:last-child]:border-0', className)}
            data-slot="table-body"
            {...properties}
        />
    );
}

function TableCaption({
    className,
    ...properties
}: React.ComponentProps<'caption'>) {
    return (
        <caption
            className={cn('mt-4 text-sm text-muted-foreground', className)}
            data-slot="table-caption"
            {...properties}
        />
    );
}

const TABLE_CELL_CLASS =
    'h-11 px-3 py-1.5 align-middle has-[[role=checkbox]]:pr-0';

function TableCell({ className, ...properties }: React.ComponentProps<'td'>) {
    return (
        <td
            className={cn(TABLE_CELL_CLASS, className)}
            data-slot="table-cell"
            {...properties}
        />
    );
}

function TableFooter({
    className,
    ...properties
}: React.ComponentProps<'tfoot'>) {
    return (
        <tfoot
            className={cn(
                'border-t border-line bg-surface-sunken font-medium [&>tr]:last:border-b-0',
                className,
            )}
            data-slot="table-footer"
            {...properties}
        />
    );
}

function TableGroupHeader({
    className,
    ...properties
}: Omit<React.ComponentProps<'th'>, 'scope'>) {
    return (
        <th
            className={cn(
                TABLE_CELL_CLASS,
                'text-left text-sm font-medium whitespace-normal text-ink',
                className,
            )}
            data-slot="table-group-header"
            scope="rowgroup"
            {...properties}
        />
    );
}

function TableHead({ className, ...properties }: React.ComponentProps<'th'>) {
    return (
        <th
            className={cn(
                'h-10 px-3 text-left align-middle text-sm font-medium text-muted-foreground has-[[role=checkbox]]:pr-0',
                className,
            )}
            data-slot="table-head"
            {...properties}
        />
    );
}

function TableHeader({
    className,
    ...properties
}: React.ComponentProps<'thead'>) {
    return (
        <thead
            className={cn(
                'bg-muted [&_tr]:border-b [&_tr]:border-line [&_tr]:hover:bg-transparent',
                className,
            )}
            data-slot="table-header"
            {...properties}
        />
    );
}

function TableRow({ className, ...properties }: React.ComponentProps<'tr'>) {
    return (
        <tr
            className={cn(
                'border-b border-line-faint transition-colors hover:bg-muted data-[state=selected]:bg-surface-high',
                className,
            )}
            data-slot="table-row"
            {...properties}
        />
    );
}

function TableRowHeader({
    className,
    ...properties
}: Omit<React.ComponentProps<'th'>, 'scope'>) {
    return (
        <th
            className={cn(TABLE_CELL_CLASS, 'text-left font-normal', className)}
            data-slot="table-row-header"
            scope="row"
            {...properties}
        />
    );
}

export {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableFooter,
    TableGroupHeader,
    TableHead,
    TableHeader,
    TableRow,
    TableRowHeader,
};
