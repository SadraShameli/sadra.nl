'use client';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Dumbbell } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { labelColumn } from '~/app/[locale]/(dashboard)/lifting/_components/shared/labelColumn';
import { ListLimitNote } from '~/components/ListLimitNote';
import { LoadNotice } from '~/components/LoadedContent';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { NoMatchesState } from '~/components/ui/empty-state';
import { FilterToggle } from '~/components/ui/filter-toggle';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { INITIAL_EXERCISES } from './initialQueries';

export function ExercisesBrowser() {
    type ExerciseRow = RouterOutputs['lifting']['exercise']['list'][number];
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    useEffect(() => {
        const id = setTimeout(() => setDebouncedSearch(search), 250);
        return () => clearTimeout(id);
    }, [search]);

    const exercises = useQuery(
        api.lifting.exercise.list.queryOptions({
            ...INITIAL_EXERCISES,
            search: debouncedSearch,
        }),
    );

    const allRows = useMemo(() => exercises.data ?? [], [exercises.data]);

    const stats = useMemo(() => {
        const custom = allRows.filter((row) => row.isCustom).length;
        return {
            builtin: allRows.length - custom,
            custom,
            total: allRows.length,
        };
    }, [allRows]);

    const columns = useMemo<DataTableColumn<ExerciseRow>[]>(
        () => [
            {
                accessorKey: 'name',
                cell: ({ row }) => (
                    <Link
                        className="font-medium text-foreground hover:underline"
                        href={routes.lifting.exercise(row.original.slug)}
                    >
                        {row.original.name}
                    </Link>
                ),
                header: t('exercises.name'),
                meta: { isRowHeader: true },
            },
            {
                ...labelColumn(format, (exercise: ExerciseRow) =>
                    t(`labels.muscles.${exercise.primaryMuscle}`),
                ),
                cell: ({ row }) => (
                    <span className="text-xs text-muted-foreground capitalize">
                        {t(`labels.muscles.${row.original.primaryMuscle}`)}
                    </span>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('exercises.muscle'),
                id: 'primaryMuscle',
            },
            {
                ...labelColumn(format, (exercise: ExerciseRow) =>
                    t(`labels.equipment.${exercise.equipment}`),
                ),
                cell: ({ row }) => (
                    <span className="text-xs text-muted-foreground capitalize">
                        {t(`labels.equipment.${row.original.equipment}`)}
                    </span>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('exercises.equipment'),
                id: 'equipment',
            },
            {
                accessorFn: (r) => (r.isCustom ? 1 : 0),
                cell: ({ row }) =>
                    row.original.isCustom ? (
                        <Badge>{t('shared.custom')}</Badge>
                    ) : (
                        <span className="text-xs text-muted-foreground">
                            {t('exercises.builtIn')}
                        </span>
                    ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('exercises.source'),
                id: 'source',
            },
            {
                cell: ({ row }) => (
                    <Link
                        aria-label={t('exercises.openNamed', {
                            name: row.original.name,
                        })}
                        className="inline-flex items-center text-muted-foreground hover:text-foreground"
                        href={routes.lifting.exercise(row.original.slug)}
                    >
                        <ChevronRight className="size-4" />
                    </Link>
                ),
                enableSorting: false,
                header: () => (
                    <span className="sr-only">{t('shared.open')}</span>
                ),
                id: 'open',
                meta: { isHiddenInCards: true },
            },
        ],
        [format, t],
    );

    if (exercises.isError && exercises.data === undefined) {
        return <LoadNotice noun={t('exercises.noun')} query={exercises} />;
    }

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('exercises.noun')} query={exercises} />
            <StatStrip
                isLoading={exercises.isLoading}
                items={[
                    {
                        id: 'total',
                        label: t('exercises.total'),
                        value: stats.total.toString(),
                    },
                    {
                        id: 'custom',
                        label: t('shared.custom'),
                        value: stats.custom.toString(),
                    },
                    {
                        id: 'built-in',
                        label: t('exercises.builtIn'),
                        value: stats.builtin.toString(),
                    },
                ]}
            />

            <ToolPanel
                contentClassName="flex flex-col gap-4"
                title={t('exercises.library')}
            >
                <DataTable<ExerciseRow>
                    columns={columns}
                    data={allRows}
                    emptyState={
                        <NoMatchesState
                            icon={Dumbbell}
                            noun={t('exercises.noun')}
                        />
                    }
                    filterPlaceholder={t('exercises.search')}
                    headerActions={(table) => {
                        const sourceColumn = table.getColumn('source');
                        return (
                            <div className="flex flex-wrap items-center gap-2">
                                <DataTableFacetSelect
                                    column={table.getColumn('primaryMuscle')}
                                    label={t('exercises.muscle')}
                                    placeholder={t('exercises.allMuscles')}
                                />
                                <DataTableFacetSelect
                                    column={table.getColumn('equipment')}
                                    label={t('exercises.equipment')}
                                    placeholder={t('exercises.allGear')}
                                />
                                <FilterToggle
                                    isPressed={
                                        sourceColumn?.getFilterValue() === 1
                                    }
                                    label={t('exercises.customOnly')}
                                    onPressedChange={(pressed) =>
                                        sourceColumn?.setFilterValue(
                                            pressed ? 1 : undefined,
                                        )
                                    }
                                />
                            </div>
                        );
                    }}
                    isLoading={exercises.isLoading}
                    rowId={(r) => r.id}
                    search={{ onChange: setSearch, value: search }}
                    showFilter
                />
                <ListLimitNote
                    count={allRows.length}
                    hint={t('exercises.searchForOthers')}
                    limit={INITIAL_EXERCISES.limit}
                    noun="exercises"
                />
            </ToolPanel>
        </div>
    );
}
