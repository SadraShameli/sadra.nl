'use client';

import { type RowData } from '@tanstack/react-table';
import { Columns3 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type Ref } from 'react';

import { Button } from '~/components/ui/button';
import {
    columnNameOf,
    type DataTableInstance,
} from '~/components/ui/data-table.features';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { FILTER_CONTROL_CLASS } from '~/components/ui/filter-control';
import { cn } from '~/lib/utilities';

export type DataTableColumnsMenuProperties<TData extends RowData> = {
    className?: string;
    isIconOnly?: boolean;
    table: DataTableInstance<TData>;
};

export function DataTableColumnsMenu<TData extends RowData>({
    className,
    isIconOnly = false,
    table,
}: DataTableColumnsMenuProperties<TData>) {
    const t = useTranslations('common.table');
    const fields = hideableColumnsOf(table);
    const fixedFields = table
        .getAllLeafColumns()
        .flatMap(({ columnDef, id }) => {
            const name = columnNameOf(columnDef);
            return name !== undefined && columnDef.meta?.isRowHeader === true
                ? { id, name }
                : [];
        });
    const isLastVisible =
        fixedFields.length === 0 &&
        fields.filter(({ column }) => column.getIsVisible()).length === 1;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    aria-label={isIconOnly ? t('columns') : undefined}
                    className={cn(
                        FILTER_CONTROL_CLASS,
                        'shrink-0 px-3 font-normal',
                        className,
                    )}
                    type="button"
                    variant="outline"
                >
                    <Columns3 aria-hidden />
                    {!isIconOnly && t('columns')}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                aria-label={t('columns')}
                className="max-h-[min(var(--radix-dropdown-menu-content-available-height),24rem)] scroll-cue"
            >
                {fixedFields.map(({ id, name }) => (
                    <DropdownMenuCheckboxItem checked disabled key={id}>
                        {name}
                    </DropdownMenuCheckboxItem>
                ))}
                {fields.map(({ column, name }) => (
                    <DropdownMenuCheckboxItem
                        checked={column.getIsVisible()}
                        disabled={column.getIsVisible() && isLastVisible}
                        key={column.id}
                        onCheckedChange={(isChecked) =>
                            column.toggleVisibility(isChecked)
                        }
                        onSelect={(event) => event.preventDefault()}
                    >
                        {name}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function DataTableColumnsMenuPlace({
    ref,
}: {
    readonly ref: Ref<HTMLSpanElement>;
}) {
    return (
        <span
            className="hidden h-8 min-w-28 justify-end md:flex print:hidden"
            data-slot="columns-menu-place"
            ref={ref}
        />
    );
}

export function hideableColumnsOf<TData extends RowData>(
    table: DataTableInstance<TData>,
) {
    return table.getAllLeafColumns().flatMap((column) => {
        const { meta } = column.columnDef;
        const name = columnNameOf(column.columnDef);
        return name === undefined ||
            meta?.isRowHeader === true ||
            meta?.isRowActions === true ||
            meta?.isHeaderHidden === true ||
            !column.getCanHide()
            ? []
            : { column, name };
    });
}
