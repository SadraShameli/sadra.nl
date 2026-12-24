'use client';

import { type RowData } from '@tanstack/react-table';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import { type DataTableInstance } from '~/components/ui/data-table.features';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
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
    const columns = table
        .getAllLeafColumns()
        .filter((column) => column.getCanHide());

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    className={cn(
                        FILTER_CONTROL_CLASS,
                        'shrink-0 gap-1.5 px-4',
                    )}
                    variant="outline"
                >
                    <SlidersHorizontal className="size-3.5" />
                    {t('columns')}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>{t('toggleColumns')}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {columns.map((column) => (
                    <DropdownMenuCheckboxItem
                        checked={column.getIsVisible()}
                        key={column.id}
                        onCheckedChange={(checked) =>
                            column.toggleVisibility(checked)
                        }
                        onSelect={(event) => event.preventDefault()}
                    >
                        {typeof column.columnDef.meta?.label === 'string'
                            ? column.columnDef.meta.label
                            : column.id}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
