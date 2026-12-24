'use client';

import {
    type ColumnSort,
    type RowData,
    type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { Button } from '~/components/ui/button';
import { DataTableColumnsMenu } from '~/components/ui/data-table-columns-menu';
import {
    columnNameOf,
    type DataTableInstance,
} from '~/components/ui/data-table.features';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '~/components/ui/input-group';
import { ToolbarSelect } from '~/components/ui/toolbar-select';

export type DataTableSearch = {
    readonly onChange: (value: string) => void;
    readonly value: string;
};

export function DataTableToolbar<TData extends RowData>({
    canReset,
    end,
    filters,
    hasColumnsMenu,
    onReset,
    onSort,
    search,
    searchLabel,
    sort,
    table,
}: {
    readonly canReset: boolean;
    readonly end?: ReactNode;
    readonly filters?: ReactNode;
    readonly hasColumnsMenu: boolean;
    readonly onReset: () => void;
    readonly onSort: (sorting: SortingState) => void;
    readonly search?: DataTableSearch;
    readonly searchLabel?: string;
    readonly sort: ColumnSort | undefined;
    readonly table: DataTableInstance<TData>;
}) {
    const t = useTranslations('common.table');
    return (
        <div
            className="flex flex-wrap items-center gap-2"
            data-slot="data-table-toolbar"
        >
            {search !== undefined && (
                <InputGroup className="md:w-75">
                    <InputGroupAddon>
                        <Search aria-hidden />
                    </InputGroupAddon>
                    <InputGroupInput
                        aria-label={searchLabel ?? t('search')}
                        onChange={(event) =>
                            search.onChange(event.target.value)
                        }
                        placeholder={searchLabel ?? t('search')}
                        type="search"
                        value={search.value}
                    />
                </InputGroup>
            )}
            <PhoneSort onSort={onSort} sort={sort} table={table} />
            {filters}
            {canReset && (
                <Button
                    className="text-muted-foreground"
                    onClick={onReset}
                    size="sm"
                    type="button"
                    variant="ghost"
                >
                    {t('reset')}
                </Button>
            )}
            {(end !== undefined || hasColumnsMenu) && (
                <div className="flex flex-wrap items-center gap-2 empty:hidden md:ml-auto">
                    {end}
                    {hasColumnsMenu && <DataTableColumnsMenu table={table} />}
                </div>
            )}
        </div>
    );
}

function PhoneSort<TData extends RowData>({
    onSort,
    sort,
    table,
}: {
    readonly onSort: (sorting: SortingState) => void;
    readonly sort: ColumnSort | undefined;
    readonly table: DataTableInstance<TData>;
}) {
    const t = useTranslations('common.table');
    const fields = table
        .getVisibleLeafColumns()
        .filter((column) => column.getCanSort())
        .flatMap((column) => {
            const name = columnNameOf(column.columnDef);
            return name === undefined ? [] : { label: name, value: column.id };
        });
    if (fields.length === 0) return null;
    const isDescending = sort?.desc === true;
    const Arrow = isDescending ? ArrowDown : ArrowUp;
    return (
        <div className="hidden w-full items-center gap-2 table-cards:flex">
            <ToolbarSelect
                className="max-w-none min-w-0 flex-1"
                label={t('sortBy')}
                onValueChange={(id) => onSort([{ desc: isDescending, id }])}
                options={
                    sort === undefined
                        ? [
                              {
                                  disabled: true,
                                  label: t('sortBy'),
                                  value: UNSORTED,
                              },
                              ...fields,
                          ]
                        : fields
                }
                value={sort?.id ?? UNSORTED}
            />
            <Button
                aria-label={t(isDescending ? 'ascending' : 'descending')}
                disabled={sort === undefined}
                onClick={() => {
                    if (sort !== undefined)
                        onSort([{ desc: !isDescending, id: sort.id }]);
                }}
                size="icon"
                type="button"
                variant="outline"
            >
                <Arrow aria-hidden />
            </Button>
        </div>
    );
}

const UNSORTED = '__unsorted__';
