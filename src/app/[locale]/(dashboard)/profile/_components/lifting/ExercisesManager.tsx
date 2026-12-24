'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Dumbbell, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { type z } from 'zod';

import {
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { ListLimitNote } from '~/components/ListLimitNote';
import { LoadedContent } from '~/components/LoadedContent';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { Dialog } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { type Translator } from '~/lib/i18n/Translator';
import { useLocaleFormat } from '~/lib/i18n/useText';
import {
    type CreateCustomExerciseInput,
    customExerciseInputSchema,
} from '~/lib/lifting/schemas';
import {
    EQUIPMENT_VALUES,
    FORCE_VALUES,
    MECHANIC_VALUES,
    MUSCLE_VALUES,
} from '~/lib/lifting/types';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type ExerciseFormInput = z.input<typeof customExerciseInputSchema>;

const ExerciseColumn = {
    Equipment: 'equipment',
    Muscle: 'primaryMuscle',
} as const;

const DEFAULTS: CreateCustomExerciseInput = {
    equipment: 'barbell',
    force: 'push',
    mechanic: 'compound',
    name: '',
    primaryMuscle: 'chest',
    secondaryMuscles: [],
    tags: [],
};

interface EnumOption {
    readonly label: string;
    readonly value: string;
}

interface ExerciseDialogProperties {
    initial?: CreateCustomExerciseInput;
    onClose: () => void;
    onSubmit: (values: CreateCustomExerciseInput) => Promise<unknown>;
    open: boolean;
    pending: boolean;
    submitLabel: string;
    title: string;
}

const EXERCISE_LIMIT = 500;

export function ExercisesManager() {
    type ExerciseRow = RouterOutputs['lifting']['exercise']['list'][number];
    const t = useTranslations('profile.exercises');
    const labels = useTranslations('lifting.labels');
    const format = useLocaleFormat();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const query = useQuery(
        api.lifting.exercise.list.queryOptions({
            includeCustom: true,
            limit: EXERCISE_LIMIT,
            offset: 0,
        }),
    );

    const update = useMutation(
        api.lifting.exercise.updateCustom.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('updated'));
                await queryClient.invalidateQueries(
                    api.lifting.exercise.list.pathFilter(),
                );
            },
        }),
    );
    const remove = useMutation(
        api.lifting.exercise.deleteCustom.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('deleted'));
                await queryClient.invalidateQueries(
                    api.lifting.exercise.list.pathFilter(),
                );
            },
        }),
    );

    const [editing, setEditing] = useState<ExerciseRow | null>(null);

    const rows = useMemo(
        () => (query.data ?? []).filter((exercise) => exercise.isCustom),
        [query.data],
    );

    const columns = useMemo<DataTableColumn<ExerciseRow>[]>(
        () => [
            {
                accessorKey: 'name',
                cell: ({ row }) => (
                    <PrimaryCell>{row.original.name}</PrimaryCell>
                ),
                header: t('exercise'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (exercise) =>
                    labels(`muscles.${exercise.primaryMuscle}`),
                cell: ({ row }) => (
                    <MutedCell className="capitalize">
                        {labels(`muscles.${row.original.primaryMuscle}`)}
                    </MutedCell>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('muscle'),
                id: ExerciseColumn.Muscle,
                sortFn: sortByText(format),
            },
            {
                accessorFn: (exercise) =>
                    labels(`equipment.${exercise.equipment}`),
                cell: ({ row }) => (
                    <MutedCell className="capitalize">
                        {labels(`equipment.${row.original.equipment}`)}
                    </MutedCell>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('equipment'),
                id: ExerciseColumn.Equipment,
                sortFn: sortByText(format),
            },
            rowActionsColumn<ExerciseRow>({
                actionsOf: (exercise) => [
                    editRowAction(() => setEditing(exercise)),
                    deleteRowAction({
                        description: t('deleteDescription'),
                        onDelete: () => remove.mutate({ id: exercise.id }),
                        title: t('deleteTitle', { name: exercise.name }),
                    }),
                ],
                isPendingOf: (exercise) =>
                    remove.isPending && remove.variables.id === exercise.id,
                labelOf: (exercise) => exercise.name,
            }),
        ],
        [format, labels, remove, t],
    );

    return (
        <>
            <LoadedContent noun={t('loadedNoun')} query={query}>
                {!query.isPending && rows.length === 0 ? (
                    <ProfileCollectionEmpty
                        description={t('emptyDescription')}
                        icon={Dumbbell}
                        noun={t('noun')}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={rows}
                        emptyState={
                            <NoMatchesState icon={Dumbbell} noun={t('noun')} />
                        }
                        filterPlaceholder={t('search')}
                        headerActions={(table) => (
                            <>
                                <DataTableFacetSelect
                                    column={table.getColumn(
                                        ExerciseColumn.Muscle,
                                    )}
                                    format={capitalized}
                                    label={t('muscle')}
                                    placeholder={t('allMuscles')}
                                />
                                <DataTableFacetSelect
                                    column={table.getColumn(
                                        ExerciseColumn.Equipment,
                                    )}
                                    format={capitalized}
                                    label={t('equipment')}
                                    placeholder={t('allEquipment')}
                                />
                            </>
                        )}
                        isLoading={query.isPending}
                        rowId={(r) => r.id}
                    />
                )}
                <ListLimitNote
                    className="mt-3"
                    count={rows.length}
                    limit={EXERCISE_LIMIT}
                    noun="customExercises"
                />
            </LoadedContent>

            {editing && (
                <ExerciseDialog
                    initial={{
                        equipment: editing.equipment,
                        force: editing.force,
                        mechanic: editing.mechanic,
                        name: editing.name,
                        primaryMuscle: editing.primaryMuscle,
                        secondaryMuscles: editing.secondaryMuscles,
                        tags: editing.tags,
                    }}
                    onClose={() => setEditing(null)}
                    onSubmit={async (values) => {
                        await update.mutateAsync({
                            ...values,
                            id: editing.id,
                        });
                        setEditing(null);
                    }}
                    open
                    pending={update.isPending}
                    submitLabel={t('save')}
                    title={t('editTitle')}
                />
            )}
        </>
    );
}

export function NewExerciseButton() {
    const t = useTranslations('profile.exercises');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.lifting.exercise.createCustom.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('created'));
                await queryClient.invalidateQueries(
                    api.lifting.exercise.list.pathFilter(),
                );
            },
        }),
    );
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    return (
        <>
            <Button onClick={() => setIsCreateOpen(true)}>
                <Plus />
                {t('new')}
            </Button>
            <ExerciseDialog
                onClose={() => setIsCreateOpen(false)}
                onSubmit={async (values) => {
                    await create.mutateAsync(values);
                    setIsCreateOpen(false);
                }}
                open={isCreateOpen}
                pending={create.isPending}
                submitLabel={t('create')}
                title={t('new')}
            />
        </>
    );
}

function capitalized(value: string) {
    return <span className="capitalize">{value}</span>;
}

function EnumSelect({
    control,
    label,
    name,
    options,
}: {
    control: ReturnType<
        typeof useForm<ExerciseFormInput, unknown, CreateCustomExerciseInput>
    >['control'];
    label: string;
    name: 'equipment' | 'force' | 'mechanic' | 'primaryMuscle';
    options: readonly EnumOption[];
}) {
    const formId = useId();
    return (
        <Controller
            control={control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`${formId}-${field.name}`}>
                        {label}
                    </FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger
                            aria-invalid={fieldState.invalid}
                            id={`${formId}-${field.name}`}
                        >
                            <SelectValue>
                                {selectedLabel(options, field.value)}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {options.map(({ label: optionLabel, value }) => (
                                <SelectItem key={value} value={value}>
                                    <span className="capitalize">
                                        {optionLabel}
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                </Field>
            )}
        />
    );
}

function equipmentOptions(
    labels: Translator<'lifting.labels'>,
): readonly EnumOption[] {
    return EQUIPMENT_VALUES.map((value) => ({
        label: labels(`equipment.${value}`),
        value,
    }));
}

function ExerciseDialog({
    initial,
    onClose,
    onSubmit,
    open,
    pending,
    submitLabel,
    title,
}: ExerciseDialogProperties) {
    const t = useTranslations('profile.exercises');
    const labels = useTranslations('lifting.labels');
    const form = useForm<ExerciseFormInput, unknown, CreateCustomExerciseInput>(
        {
            defaultValues: initial ?? DEFAULTS,
            mode: 'onTouched',
            resolver: zodResolver(customExerciseInputSchema),
        },
    );

    useEffect(() => {
        if (open) form.reset(initial ?? DEFAULTS);
    }, [open, initial, form]);

    return (
        <Dialog
            onOpenChange={(o) => {
                if (!o) onClose();
            }}
            open={open}
        >
            <FormDialog
                form={form}
                onCancel={onClose}
                onSubmit={onSubmit}
                pending={pending}
                submitLabel={submitLabel}
                title={title}
            >
                <FormTextField
                    control={form.control}
                    label={t('name')}
                    name="name"
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <EnumSelect
                        control={form.control}
                        label={t('primaryMuscle')}
                        name="primaryMuscle"
                        options={muscleOptions(labels)}
                    />
                    <EnumSelect
                        control={form.control}
                        label={t('equipment')}
                        name="equipment"
                        options={equipmentOptions(labels)}
                    />
                    <EnumSelect
                        control={form.control}
                        label={t('force')}
                        name="force"
                        options={FORCE_VALUES.map((value) => ({
                            label: t(`forces.${value}`),
                            value,
                        }))}
                    />
                    <EnumSelect
                        control={form.control}
                        label={t('mechanic')}
                        name="mechanic"
                        options={MECHANIC_VALUES.map((value) => ({
                            label: t(`mechanics.${value}`),
                            value,
                        }))}
                    />
                </div>
            </FormDialog>
        </Dialog>
    );
}

function muscleOptions(
    labels: Translator<'lifting.labels'>,
): readonly EnumOption[] {
    return MUSCLE_VALUES.map((value) => ({
        label: labels(`muscles.${value}`),
        value,
    }));
}

function selectedLabel(options: readonly EnumOption[], value: string) {
    const selected = options.find((option) => option.value === value);
    return selected === undefined ? undefined : (
        <span className="capitalize">{selected.label}</span>
    );
}
