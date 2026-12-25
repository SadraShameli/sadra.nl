'use client';

import {
    type ColumnSort,
    type RowData,
    type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, Search, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId, useRef, useState } from 'react';

import { Button } from '~/components/ui/button';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { DataTableColumnsMenu } from '~/components/ui/data-table-columns-menu';
import {
    columnNameOf,
    DataTableColumnKind,
    type DataTableInstance,
} from '~/components/ui/data-table.features';
import { FILTER_CONTROL_CLASS } from '~/components/ui/filter-control';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '~/components/ui/input-group';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { cn } from '~/lib/utilities';

export type DataTableSearch = {
    readonly onChange: (value: string) => void;
    readonly value: string;
};

const FILTERS_CLASS =
    'grid w-full grid-cols-2 items-center gap-2 md:flex md:w-auto md:min-w-0 md:flex-wrap [&>.flex-wrap]:contents max-md:[&>.flex-wrap>[data-slot=field]]:col-span-2 max-md:[&>.flex-wrap>button]:w-full max-md:[&>.flex-wrap>button]:max-w-none max-md:[&>.flex-wrap>button]:justify-between max-md:[&>.flex-wrap>button]:h-auto max-md:[&>.flex-wrap>button]:min-h-10 max-md:[&>.flex-wrap>button]:text-left max-md:[&>.flex-wrap>button]:whitespace-normal max-md:[&>[data-slot=field]]:col-span-2 max-md:[&>button]:w-full max-md:[&>button]:max-w-none max-md:[&>button]:justify-between max-md:[&>button]:h-auto max-md:[&>button]:min-h-10 max-md:[&>button]:text-left max-md:[&>button]:whitespace-normal';

export function DataTableToolbar<TData extends RowData>({
    areFiltersFoldable,
    areFiltersFolded,
    end,
    filters,
    hasActiveFilter,
    hasClearButton,
    hasColumnsMenu,
    isFiltered,
    onClearFilters,
    onSort,
    search,
    searchLabel,
    sort,
    table,
}: {
    readonly areFiltersFoldable: boolean;
    readonly areFiltersFolded: boolean;
    readonly end?: ReactNode;
    readonly filters?: ReactNode;
    readonly hasActiveFilter: boolean;
    readonly hasClearButton: boolean;
    readonly hasColumnsMenu: boolean;
    readonly isFiltered: boolean;
    readonly onClearFilters: () => void;
    readonly onSort: (sorting: SortingState) => void;
    readonly search?: DataTableSearch;
    readonly searchLabel?: string;
    readonly sort: ColumnSort | undefined;
    readonly table: DataTableInstance<TData>;
}) {
    const t = useTranslations('common.table');
    const toolbarReference = useRef<HTMLDivElement>(null);
    const filtersId = useId();
    const [isOpen, setIsOpen] = useState(false);
    const hasFilters = filters !== undefined && filters !== null;
    const isFolded = hasFilters && areFiltersFoldable && !isOpen;
    const clear = () => {
        onClearFilters();
        toolbarReference.current
            ?.querySelector<HTMLElement>('input, button')
            ?.focus();
    };
    return (
        <div
            className={cn(
                'flex flex-wrap items-center gap-2 md:items-start',
                !areFiltersFolded && 'md:flex-nowrap',
            )}
            data-slot="data-table-toolbar"
            ref={toolbarReference}
        >
            {search !== undefined && (
                <InputGroup className="md:w-auto md:max-w-60 md:min-w-36 md:flex-[1_1_9rem]">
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
            {hasFilters && areFiltersFoldable && (
                <Button
                    aria-controls={filtersId}
                    aria-expanded={isOpen}
                    className={cn(
                        FILTER_CONTROL_CLASS,
                        'shrink-0 px-3 font-normal',
                        !areFiltersFolded && 'md:hidden',
                    )}
                    onClick={() => setIsOpen(!isOpen)}
                    type="button"
                    variant="outline"
                >
                    <SlidersHorizontal aria-hidden />
                    {t('filters')}
                    {hasActiveFilter && (
                        <span
                            aria-label={t('filtersActive')}
                            className="size-1.5 rounded-full bg-ink"
                            role="img"
                        />
                    )}
                </Button>
            )}
            {hasFilters && (
                <div
                    className={cn(
                        FILTERS_CLASS,
                        areFiltersFolded && 'md:order-last md:w-full',
                        isFolded && 'max-md:hidden',
                        isFolded && areFiltersFolded && 'md:hidden',
                    )}
                    id={filtersId}
                >
                    {filters}
                    {hasColumnsMenu && (
                        <DataTableColumnsMenu
                            className="hidden justify-center! table-cards:flex"
                            table={table}
                        />
                    )}
                    {hasClearButton && (
                        <ClearFiltersButton
                            active={isFiltered}
                            className="max-md:justify-center!"
                            onReset={clear}
                        />
                    )}
                </div>
            )}
            {!hasFilters && hasColumnsMenu && (
                <DataTableColumnsMenu
                    className="hidden table-cards:flex"
                    isIconOnly
                    table={table}
                />
            )}
            {(end !== undefined || hasColumnsMenu) && (
                <div
                    className={cn(
                        'flex shrink-0 flex-wrap items-center gap-2 empty:hidden md:ml-auto',
                        end === undefined && 'max-md:hidden',
                    )}
                >
                    {end}
                    {hasColumnsMenu && (
                        <DataTableColumnsMenu
                            className="table-cards:hidden"
                            table={table}
                        />
                    )}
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
    const isDescending = sort?.desc === true;
    const fields = table
        .getVisibleLeafColumns()
        .filter((column) => column.getCanSort())
        .flatMap(({ columnDef, id }) => {
            const name = columnNameOf(columnDef);
            if (name === undefined) return [];
            const isDatedOrder =
                id === sort?.id &&
                columnDef.meta?.kind === DataTableColumnKind.Date;
            return {
                label: isDatedOrder
                    ? t(isDescending ? 'newestFirst' : 'oldestFirst', { name })
                    : name,
                value: id,
            };
        });
    if (fields.length === 0) return null;
    const Arrow = isDescending ? ArrowDown : ArrowUp;
    return (
        <div className="hidden min-w-44 flex-1 items-center gap-2 table-cards:flex">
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
            {sort !== undefined && (
                <Button
                    aria-label={t(isDescending ? 'ascending' : 'descending')}
                    className="size-10"
                    onClick={() =>
                        onSort([{ desc: !isDescending, id: sort.id }])
                    }
                    size="icon"
                    type="button"
                    variant="outline"
                >
                    <Arrow aria-hidden />
                </Button>
            )}
        </div>
    );
}

const UNSORTED = '__unsorted__';
