'use client';

import { type RowData } from '@tanstack/react-table';
import { Columns3 } from 'lucide-react';
import { useTranslations } from 'next-intl';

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
    table: DataTableInstance<TData>;
};

export function DataTableColumnsMenu<TData extends RowData>({
    table,
}: DataTableColumnsMenuProperties<TData>) {
    const t = useTranslations('common.table');
    const fields = hideableColumnsOf(table);
    const visibleCount = fields.filter(({ column }) =>
        column.getIsVisible(),
    ).length;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    className={cn(
                        FILTER_CONTROL_CLASS,
                        'shrink-0 px-3 table-cards:hidden',
                    )}
                    type="button"
                    variant="outline"
                >
                    <Columns3 aria-hidden />
                    {t('columns')}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" aria-label={t('columns')}>
                {fields.map(({ column, name }) => (
                    <DropdownMenuCheckboxItem
                        checked={column.getIsVisible()}
                        disabled={column.getIsVisible() && visibleCount === 1}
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
