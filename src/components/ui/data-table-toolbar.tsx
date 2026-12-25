'use client';

import {
    type ColumnSort,
    type RowData,
    type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, Search, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
    type CSSProperties,
    type ReactNode,
    useId,
    useRef,
    useState,
} from 'react';
import { createPortal } from 'react-dom';

import { Button } from '~/components/ui/button';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { DataTableColumnsMenu } from '~/components/ui/data-table-columns-menu';
import {
    columnNameOf,
    type DataTableInstance,
} from '~/components/ui/data-table.features';
import {
    FILTER_CONTROL_CLASS,
    FILTER_ROW_CLASS,
} from '~/components/ui/filter-control';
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

const HINT_LETTER_CH = 0.95;
const HINT_ROOM_REM = 3.25;
const WIDEST_SEARCH_REM = 15;

export function DataTableToolbar<TData extends RowData>({
    areFiltersFoldable,
    areFiltersFolded,
    columnsMenuPlace,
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
    readonly columnsMenuPlace: HTMLElement | null | undefined;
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
    const hasOwnColumnsMenu = hasColumnsMenu && columnsMenuPlace === undefined;
    const hasDesktopTools =
        search !== undefined ||
        hasFilters ||
        end !== undefined ||
        hasOwnColumnsMenu;
    const hint = searchLabel ?? t('search');
    const hintWidth = `calc(${String(hint.length * HINT_LETTER_CH)}ch + ${String(HINT_ROOM_REM)}rem)`;
    return (
        <div
            className={cn(
                'flex flex-wrap items-center gap-2',
                !hasDesktopTools && 'md:hidden',
            )}
            data-slot="data-table-toolbar"
            ref={toolbarReference}
        >
            {search !== undefined && (
                <InputGroup
                    className="md:w-auto md:max-w-(--widest-search) md:min-w-(--hint-width) md:flex-[1_1_var(--hint-width)] md:text-sm"
                    style={
                        {
                            '--hint-width': hintWidth,
                            '--widest-search': `max(${String(WIDEST_SEARCH_REM)}rem, ${hintWidth})`,
                        } as CSSProperties
                    }
                >
                    <InputGroupAddon>
                        <Search aria-hidden />
                    </InputGroupAddon>
                    <InputGroupInput
                        aria-label={hint}
                        onChange={(event) =>
                            search.onChange(event.target.value)
                        }
                        placeholder={hint}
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
                        'relative shrink-0 px-3 font-normal',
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
                            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-ink"
                            role="img"
                        />
                    )}
                </Button>
            )}
            {hasFilters && (
                <div
                    className={cn(
                        FILTER_ROW_CLASS,
                        areFiltersFolded ? 'md:order-last' : 'md:contents',
                        isFolded && 'max-md:hidden',
                        isFolded && areFiltersFolded && 'md:hidden',
                    )}
                    id={filtersId}
                >
                    {filters}
                    <div
                        className={cn(
                            'flex w-full gap-2 md:contents',
                            !hasColumnsMenu && !isFiltered && 'max-md:hidden',
                        )}
                    >
                        {hasColumnsMenu && (
                            <DataTableColumnsMenu
                                className="hidden flex-1 table-cards:flex"
                                table={table}
                            />
                        )}
                        {hasClearButton && (
                            <ClearFiltersButton
                                active={isFiltered}
                                className="max-md:flex-1"
                                onReset={clear}
                            />
                        )}
                    </div>
                </div>
            )}
            {!hasFilters && hasColumnsMenu && (
                <DataTableColumnsMenu
                    className="hidden table-cards:flex"
                    isIconOnly
                    table={table}
                />
            )}
            {(end !== undefined || hasOwnColumnsMenu) && (
                <div
                    className={cn(
                        'flex shrink-0 flex-wrap items-center gap-2 empty:hidden md:ml-auto',
                        end === undefined && 'max-md:hidden',
                    )}
                >
                    {end}
                    {hasOwnColumnsMenu && (
                        <DataTableColumnsMenu
                            className="table-cards:hidden"
                            table={table}
                        />
                    )}
                </div>
            )}
            {hasColumnsMenu &&
                columnsMenuPlace &&
                createPortal(
                    <DataTableColumnsMenu className="md:h-8" table={table} />,
                    columnsMenuPlace,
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
            return name === undefined ? [] : { label: name, value: id };
        });
    if (fields.length === 0) return null;
    const Arrow = isDescending ? ArrowDown : ArrowUp;
    return (
        <div className="hidden flex-auto items-center gap-2 table-cards:flex">
            <ToolbarSelect
                className="flex-1"
                label={t('sortBy')}
                onValueChange={(id) => onSort([{ desc: isDescending, id }])}
                options={fields}
                placeholder={t('sortBy')}
                value={sort?.id ?? ''}
            />
            {sort !== undefined && (
                <Button
                    aria-label={t(isDescending ? 'ascending' : 'descending')}
                    className="size-10 shrink-0"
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
