'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parseISO } from 'date-fns';
import { ExternalLink, LibraryBig, LogOut, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { toast } from 'sonner';

import {
    LINKED_ROW_CLASS,
    MutedCell,
    PrimaryCell,
    PrimaryLinkCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { DashboardActions, DashboardSection } from '~/components/dashboard';
import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import {
    deleteRowAction,
    linkRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
    type DataTableInstance,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { NoMatchesState } from '~/components/ui/empty-state';
import { FilterSelect } from '~/components/ui/filter-select';
import { Link } from '~/lib/i18n/navigation';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type ProgramOwned =
    RouterOutputs['lifting']['program']['listMine']['owned'][number];

const ProgramColumn = {
    Category: 'category',
    DaysPerWeek: 'daysPerWeek',
    Status: 'status',
} as const;

export function ProgramsManager() {
    type ProgramEnrollment =
        RouterOutputs['lifting']['program']['listMine']['enrollments'][number];
    const t = useTranslations('profile.programs');
    const labels = useTranslations('lifting.labels');
    const format = useLocaleFormat();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const mine = useQuery(api.lifting.program.listMine.queryOptions());
    const official = useQuery(api.lifting.program.listOfficial.queryOptions());

    const customProgramDeleteMutation = useMutation(
        api.lifting.program.deleteCustom.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('deleted'));
                await queryClient.invalidateQueries(
                    api.lifting.program.listMine.pathFilter(),
                );
            },
        }),
    );
    const unenroll = useMutation(
        api.lifting.program.unenroll.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('unenrolled'));
                await queryClient.invalidateQueries(
                    api.lifting.program.listMine.pathFilter(),
                );
            },
        }),
    );

    const ownedRows = useMemo(() => mine.data?.owned ?? [], [mine.data]);
    const enrollments = useMemo(
        () => mine.data?.enrollments ?? [],
        [mine.data],
    );

    const programNameById = useMemo(() => {
        const map = new Map<string, string>();
        for (const p of ownedRows) map.set(p.id, p.name);
        const officialPrograms = official.data ?? [];
        for (const p of officialPrograms) map.set(p.id, p.name);
        return map;
    }, [ownedRows, official.data]);

    const ownedColumns = useMemo<DataTableColumn<ProgramOwned>[]>(
        () => [
            {
                accessorKey: 'name',
                cell: ({ row }) => (
                    <PrimaryLinkCell
                        href={routes.lifting.program(row.original.slug)}
                    >
                        {row.original.name}
                    </PrimaryLinkCell>
                ),
                header: t('name'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (program) =>
                    labels(`programCategories.${program.category}`),
                cell: ({ row }) => (
                    <MutedCell className="capitalize">
                        {labels(`programCategories.${row.original.category}`)}
                    </MutedCell>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('category'),
                id: ProgramColumn.Category,
                sortFn: sortByText(format),
            },
            {
                accessorKey: ProgramColumn.DaysPerWeek,
                cell: ({ row }) => (
                    <MutedCell>
                        {t('structureOf', {
                            days: row.original.daysPerWeek,
                            weeks: row.original.lengthWeeks,
                        })}
                    </MutedCell>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('structure'),
            },
            rowActionsColumn<ProgramOwned>({
                actionsOf: (program) => [
                    linkRowAction({
                        href: routes.lifting.program(program.slug),
                        icon: ExternalLink,
                        label: t('open'),
                    }),
                    deleteRowAction({
                        description: t('deleteDescription'),
                        onDelete: () =>
                            customProgramDeleteMutation.mutate({
                                id: program.id,
                            }),
                        title: t('deleteTitle', { name: program.name }),
                    }),
                ],
                isPendingOf: (program) =>
                    customProgramDeleteMutation.isPending &&
                    customProgramDeleteMutation.variables.id === program.id,
                labelOf: (program) => program.name,
            }),
        ],
        [customProgramDeleteMutation, format, labels, t],
    );

    const enrollmentColumns = useMemo<
        DataTableColumn<ProgramEnrollment>[]
    >(() => {
        const programNameOf = (enrollment: ProgramEnrollment): string =>
            programNameById.get(enrollment.programId) ?? t('program');
        const positionOf = (enrollment: ProgramEnrollment): string =>
            t('positionAt', {
                day: String(enrollment.currentDay),
                week: String(enrollment.currentWeek),
            });
        return [
            {
                accessorFn: programNameOf,
                cell: ({ row }) => (
                    <PrimaryCell>{programNameOf(row.original)}</PrimaryCell>
                ),
                header: t('program'),
                id: 'programId',
                meta: { isRowHeader: true },
                sortFn: sortByText(format),
            },
            {
                accessorFn: (enrollment) =>
                    labels(`programStatuses.${enrollment.status}`),
                cell: ({ row }) => (
                    <Badge className="capitalize">
                        {labels(`programStatuses.${row.original.status}`)}
                    </Badge>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('status'),
                id: ProgramColumn.Status,
                sortFn: sortByText(format),
            },
            {
                accessorFn: positionOf,
                cell: ({ row }) => (
                    <MutedCell>{positionOf(row.original)}</MutedCell>
                ),
                header: t('position'),
                id: 'position',
                sortFn: (a, b) =>
                    a.original.currentWeek - b.original.currentWeek ||
                    a.original.currentDay - b.original.currentDay,
            },
            {
                accessorFn: (r) => toDate(r.startDate)?.getTime() ?? 0,
                cell: ({ row }) => (
                    <ProfileDateCell
                        precision={ProfileDatePrecision.Day}
                        value={toDate(row.original.startDate)}
                    />
                ),
                header: t('started'),
                id: 'startDate',
            },
            rowActionsColumn<ProgramEnrollment>({
                actionsOf: (enrollment) => [
                    {
                        confirm: {
                            confirmLabel: t('unenroll'),
                            description: t('unenrollDescription'),
                            title: t('unenrollTitle'),
                        },
                        icon: LogOut,
                        isDestructive: true,
                        kind: RowActionKind.Select,
                        label: t('unenroll'),
                        onSelect: () => unenroll.mutate({ id: enrollment.id }),
                    },
                ],
                isPendingOf: (enrollment) =>
                    unenroll.isPending &&
                    unenroll.variables.id === enrollment.id,
                labelOf: programNameOf,
            }),
        ];
    }, [format, labels, programNameById, t, unenroll]);

    return (
        <div className="flex flex-col gap-7">
            <DashboardActions>
                <Button asChild>
                    <Link href={routes.lifting.programs}>
                        <Plus />
                        {t('browse')}
                    </Link>
                </Button>
            </DashboardActions>
            <DashboardSection isDivided={false} title={t('enrollments.title')}>
                <LoadedContent noun={t('enrollments.noun')} query={mine}>
                    <LoadNotice
                        className="mb-3"
                        noun={t('officialNoun')}
                        query={official}
                    />
                    {!mine.isLoading && enrollments.length === 0 ? (
                        <ProfileCollectionEmpty
                            description={t('enrollments.emptyDescription')}
                            icon={LibraryBig}
                            noun={t('enrollments.noun')}
                        />
                    ) : (
                        <DataTable
                            columns={enrollmentColumns}
                            data={enrollments}
                            emptyState={
                                <NoMatchesState
                                    icon={LibraryBig}
                                    noun={t('enrollments.noun')}
                                />
                            }
                            filterPlaceholder={t('enrollments.search')}
                            headerActions={(table) => (
                                <DataTableFacetSelect
                                    column={table.getColumn(
                                        ProgramColumn.Status,
                                    )}
                                    format={(value) => (
                                        <span className="capitalize">
                                            {value}
                                        </span>
                                    )}
                                    label={t('status')}
                                    placeholder={t('allStatuses')}
                                />
                            )}
                            isFlat
                            isLoading={mine.isLoading}
                            rowId={(r) => r.id}
                            showFilter
                        />
                    )}
                </LoadedContent>
            </DashboardSection>
            <DashboardSection isDivided={false} title={t('title')}>
                <LoadedContent noun={t('noun')} query={mine}>
                    {!mine.isLoading && ownedRows.length === 0 ? (
                        <ProfileCollectionEmpty
                            description={t('emptyDescription')}
                            icon={LibraryBig}
                            noun={t('noun')}
                        />
                    ) : (
                        <DataTable
                            columns={ownedColumns}
                            data={ownedRows}
                            emptyState={
                                <NoMatchesState
                                    icon={LibraryBig}
                                    noun={t('noun')}
                                />
                            }
                            filterPlaceholder={t('search')}
                            headerActions={(table) => (
                                <>
                                    <DataTableFacetSelect
                                        column={table.getColumn(
                                            ProgramColumn.Category,
                                        )}
                                        format={(value) => (
                                            <span className="capitalize">
                                                {value}
                                            </span>
                                        )}
                                        label={t('category')}
                                        placeholder={t('allCategories')}
                                    />
                                    <FrequencySelect table={table} />
                                </>
                            )}
                            isFlat
                            isLoading={mine.isLoading}
                            rowClassName={() => LINKED_ROW_CLASS}
                            rowId={(r) => r.id}
                            showFilter
                        />
                    )}
                </LoadedContent>
            </DashboardSection>
        </div>
    );
}

function FrequencySelect({
    table,
}: {
    table: DataTableInstance<ProgramOwned>;
}) {
    const t = useTranslations('profile.programs');
    const column = table.getColumn(ProgramColumn.DaysPerWeek);
    if (!column) return null;
    const options = [...column.getFacetedUniqueValues()]
        .filter(
            (entry): entry is [number, number] => typeof entry[0] === 'number',
        )
        .toSorted(([a], [b]) => a - b)
        .map(([days, count]) => ({
            count,
            label: t('daysPerWeek', { days: String(days) }),
            value: String(days),
        }));
    const current = column.getFilterValue();
    return (
        <FilterSelect
            label={t('frequency')}
            onValueChange={(value) =>
                column.setFilterValue(
                    value === undefined ? undefined : Number(value),
                )
            }
            options={options}
            placeholder={t('anyFrequency')}
            value={typeof current === 'number' ? String(current) : undefined}
        />
    );
}

function toDate(raw: unknown): Date | null {
    if (raw instanceof Date) {
        return Number.isNaN(raw.getTime()) ? null : raw;
    }
    if (typeof raw === 'string' || typeof raw === 'number') {
        const d = typeof raw === 'string' ? parseISO(raw) : new Date(raw);
        return Number.isNaN(d.getTime()) ? null : d;
    }
    return null;
}
