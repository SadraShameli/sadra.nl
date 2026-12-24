'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, ExternalLink, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { LoadedContent } from '~/app/[locale]/(dashboard)/profile/_components/LoadedContent';
import {
    LINKED_ROW_CLASS,
    MutedCell,
    PrimaryLinkCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { DashboardActions } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { ListLimitNote } from '~/components/ListLimitNote';
import {
    deleteRowAction,
    editRowAction,
    linkRowAction,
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
import { DataTableDateRange } from '~/components/ui/data-table-date-range';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { Dialog } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { FilterSelect } from '~/components/ui/filter-select';
import { Input } from '~/components/ui/input';
import { Textarea } from '~/components/ui/textarea';
import { Link } from '~/lib/i18n/navigation';
import { useLocaleFormat, useText } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import { WorkoutDuration } from '~/lib/lifting/workout-duration';
import { workoutName } from '~/lib/lifting/workout-name';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type WorkoutRow = RouterOutputs['lifting']['workout']['list'][number];

const WorkoutColumn = {
    Date: 'date',
    Duration: 'duration',
    Status: 'status',
} as const;

const WorkoutStatus = {
    Completed: 'completed',
    InProgress: 'in-progress',
} as const;

const WORKOUT_LIMIT = 200;

const workoutEditSchema = z.object({
    bodyweightKg: z.number().positive().max(500).nullable(),
    name: z.string().trim().max(128).nullable(),
    notes: z.string().max(4000).nullable(),
});

type WorkoutEditValues = z.infer<typeof workoutEditSchema>;

export function WorkoutsManager() {
    const t = useTranslations('profile.workouts');
    const liftingT = useTranslations('lifting');
    const format = useLocaleFormat();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const workouts = useQuery(
        api.lifting.workout.list.queryOptions({
            from: new Date(0),
            limit: WORKOUT_LIMIT,
            offset: 0,
        }),
    );

    const update = useMutation(
        api.lifting.workout.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('updated'));
                await queryClient.invalidateQueries(
                    api.lifting.workout.list.pathFilter(),
                );
            },
        }),
    );
    const remove = useMutation(
        api.lifting.workout.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('deleted'));
                await queryClient.invalidateQueries(
                    api.lifting.workout.list.pathFilter(),
                );
            },
        }),
    );

    const [editing, setEditing] = useState<null | WorkoutRow>(null);

    const rows = useMemo(() => workouts.data ?? [], [workouts.data]);

    const columns = useMemo<DataTableColumn<WorkoutRow>[]>(
        () => [
            {
                accessorFn: (workout) => workoutName({ t: liftingT }, workout),
                cell: ({ row }) => (
                    <PrimaryLinkCell
                        href={routes.lifting.workout(row.original.id)}
                    >
                        {workoutName({ t: liftingT }, row.original)}
                    </PrimaryLinkCell>
                ),
                header: t('workout'),
                id: 'name',
                meta: { isRowHeader: true },
                sortFn: sortByText(format),
            },
            {
                accessorFn: (r) => new Date(r.startedAt).getTime(),
                cell: ({ row }) => (
                    <ProfileDateCell
                        precision={ProfileDatePrecision.Day}
                        value={new Date(row.original.startedAt)}
                    />
                ),
                filterFn: DataTableFilterFunction.InNumberRange,
                header: t('date'),
                id: WorkoutColumn.Date,
            },
            {
                accessorFn: (r) => WorkoutDuration.seconds(r) ?? -1,
                cell: ({ row }) => {
                    const dur = WorkoutDuration.seconds(row.original);
                    return (
                        <MutedCell>
                            {dur === null
                                ? t('stillOpen')
                                : DurationFormat.seconds(format, dur)}
                        </MutedCell>
                    );
                },
                filterFn: DataTableFilterFunction.InNumberRange,
                header: t('duration'),
                id: WorkoutColumn.Duration,
            },
            {
                accessorFn: (workout) =>
                    t(`statuses.${workoutStatusOf(workout)}`),
                cell: ({ row }) => (
                    <Badge>
                        {t(`statuses.${workoutStatusOf(row.original)}`)}
                    </Badge>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('status'),
                id: WorkoutColumn.Status,
                sortFn: sortByText(format),
            },
            rowActionsColumn<WorkoutRow>({
                actionsOf: (workout) => [
                    linkRowAction({
                        href: routes.lifting.workout(workout.id),
                        icon: ExternalLink,
                        label: t('open'),
                    }),
                    editRowAction(() => setEditing(workout)),
                    deleteRowAction({
                        description: t('deleteDescription'),
                        onDelete: () => remove.mutate({ id: workout.id }),
                        title: t('deleteTitle', {
                            name: workoutName({ t: liftingT }, workout),
                        }),
                    }),
                ],
                isPendingOf: (workout) =>
                    remove.isPending && remove.variables.id === workout.id,
                labelOf: (workout) => workoutName({ t: liftingT }, workout),
            }),
        ],
        [format, liftingT, remove, t],
    );

    return (
        <>
            <DashboardActions>
                <Button asChild>
                    <Link href={routes.lifting.log}>
                        <Play />
                        {t('start')}
                    </Link>
                </Button>
            </DashboardActions>
            <LoadedContent noun={t('noun')} query={workouts}>
                {!workouts.isLoading && rows.length === 0 ? (
                    <ProfileCollectionEmpty
                        description={t('emptyDescription')}
                        icon={Calendar}
                        noun={t('noun')}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={rows}
                        emptyState={
                            <NoMatchesState icon={Calendar} noun={t('noun')} />
                        }
                        filterPlaceholder={t('search')}
                        headerActions={(table) => (
                            <>
                                <DataTableFacetSelect
                                    column={table.getColumn(
                                        WorkoutColumn.Status,
                                    )}
                                    label={t('status')}
                                    placeholder={t('allStatuses')}
                                />
                                <DurationSelect table={table} />
                                <DataTableDateRange
                                    align="end"
                                    column={table.getColumn(WorkoutColumn.Date)}
                                    label={t('workoutDate')}
                                    maxDate={new Date()}
                                    placeholder={t('anyTime')}
                                />
                            </>
                        )}
                        isFlat
                        isLoading={workouts.isLoading}
                        rowClassName={() => LINKED_ROW_CLASS}
                        rowId={(r) => r.id}
                        showFilter
                    />
                )}
                <ListLimitNote
                    className="mt-3"
                    count={rows.length}
                    limit={WORKOUT_LIMIT}
                    noun="workouts"
                />
            </LoadedContent>

            {editing && (
                <WorkoutEditDialog
                    initial={editing}
                    onClose={() => setEditing(null)}
                    onSubmit={async (values) => {
                        await update.mutateAsync({
                            bodyweightKg: values.bodyweightKg,
                            id: editing.id,
                            name: values.name,
                            notes: values.notes,
                        });
                        setEditing(null);
                    }}
                    pending={update.isPending}
                />
            )}
        </>
    );
}

function DurationSelect({ table }: { table: DataTableInstance<WorkoutRow> }) {
    const t = useTranslations('profile.workouts');
    const lifting = useText('lifting');
    const column = table.getColumn(WorkoutColumn.Duration);
    if (!column) return null;
    const current = column.getFilterValue();
    const selected = WorkoutDuration.bucketForFilterValue(current);
    return (
        <FilterSelect
            label={t('duration')}
            onValueChange={(value) =>
                column.setFilterValue(
                    WorkoutDuration.bucketForValue(value)?.range,
                )
            }
            options={WorkoutDuration.options(lifting)}
            placeholder={t('anyDuration')}
            value={selected?.value}
        />
    );
}

function WorkoutEditDialog({
    initial,
    onClose,
    onSubmit,
    pending,
}: {
    initial: WorkoutRow;
    onClose: () => void;
    onSubmit: (values: WorkoutEditValues) => Promise<unknown>;
    pending: boolean;
}) {
    const t = useTranslations('profile.workouts');
    const form = useForm<WorkoutEditValues>({
        defaultValues: {
            bodyweightKg: initial.bodyweightKg ?? null,
            name: initial.name ?? null,
            notes: initial.notes ?? null,
        },
        mode: 'onTouched',
        resolver: zodResolver(workoutEditSchema),
    });
    const formId = useId();

    useEffect(() => {
        form.reset({
            bodyweightKg: initial.bodyweightKg ?? null,
            name: initial.name ?? null,
            notes: initial.notes ?? null,
        });
    }, [initial, form]);

    return (
        <Dialog
            onOpenChange={(o) => {
                if (!o) onClose();
            }}
            open
        >
            <FormDialog
                form={form}
                onCancel={onClose}
                onSubmit={onSubmit}
                pending={pending}
                submitLabel={t('save')}
                title={t('editTitle')}
            >
                <Controller
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-name`}>
                                {t('name')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-name`}
                                onChange={(event) =>
                                    field.onChange(
                                        event.target.value === ''
                                            ? null
                                            : event.target.value,
                                    )
                                }
                                ref={field.ref}
                                value={field.value ?? ''}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="bodyweightKg"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-bodyweightKg`}>
                                {t('bodyweight')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-bodyweightKg`}
                                inputMode="decimal"
                                onChange={(event) => {
                                    if (event.target.value === '') {
                                        field.onChange(null);
                                        return;
                                    }
                                    const n = Number(event.target.value);
                                    field.onChange(
                                        Number.isFinite(n) ? n : null,
                                    );
                                }}
                                ref={field.ref}
                                step="0.1"
                                type="number"
                                value={field.value ?? ''}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="notes"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-notes`}>
                                {t('notes')}
                            </FieldLabel>
                            <Textarea
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-notes`}
                                onChange={(event) =>
                                    field.onChange(
                                        event.target.value === ''
                                            ? null
                                            : event.target.value,
                                    )
                                }
                                ref={field.ref}
                                rows={4}
                                value={field.value ?? ''}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
            </FormDialog>
        </Dialog>
    );
}

function workoutStatusOf(
    workout: Pick<WorkoutRow, 'endedAt'>,
): (typeof WorkoutStatus)[keyof typeof WorkoutStatus] {
    return workout.endedAt ? WorkoutStatus.Completed : WorkoutStatus.InProgress;
}
