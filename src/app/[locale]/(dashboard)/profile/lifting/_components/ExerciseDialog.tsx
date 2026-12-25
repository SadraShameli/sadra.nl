'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormSelectField,
    type FormSelectOption,
    FormTextField,
} from '~/components/FormFields';
import { Button } from '~/components/ui/button';
import { Dialog } from '~/components/ui/dialog';
import { FieldRow } from '~/components/ui/field';
import { Textarea } from '~/components/ui/textarea';
import { errorText } from '~/lib/i18n/ErrorText';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import {
    EQUIPMENT_VALUES,
    FORCE_VALUES,
    MECHANIC_VALUES,
    MUSCLE_VALUES,
} from '~/lib/lifting/types';
import { formNameSchema, tooLongText } from '~/lib/schemas/formText';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type Exercise = RouterOutputs['lifting']['exercise']['list'][number];

const INSTRUCTIONS_LIMIT = 4000;
const NAME_LIMIT = 128;

const exerciseFormSchema = z.object({
    equipment: z.enum(EQUIPMENT_VALUES, {
        error: errorText('lifting.chooseEquipment'),
    }),
    force: z.enum(FORCE_VALUES, { error: errorText('lifting.chooseForce') }),
    instructions: z
        .string()
        .trim()
        .max(INSTRUCTIONS_LIMIT, { error: tooLongText(INSTRUCTIONS_LIMIT) })
        .transform((text) => (text === '' ? null : text)),
    mechanic: z.enum(MECHANIC_VALUES, {
        error: errorText('lifting.chooseKind'),
    }),
    name: formNameSchema(NAME_LIMIT),
    primaryMuscle: z.enum(MUSCLE_VALUES, {
        error: errorText('lifting.chooseMuscle'),
    }),
});

type ChoiceName = 'equipment' | 'force' | 'mechanic' | 'primaryMuscle';

type ExerciseInput = Record<'instructions' | 'name' | ChoiceName, string>;

type ExerciseValues = z.output<typeof exerciseFormSchema>;

export function AddExerciseButton() {
    const { t } = useText('lifting');
    const [isOpen, setIsOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setIsOpen(true)} type="button">
                <Plus />
                {t('exercises.add')}
            </Button>
            {isOpen && <ExerciseDialog onClose={() => setIsOpen(false)} />}
        </>
    );
}

export function ExerciseDialog({
    exercise,
    onClose,
}: {
    readonly exercise?: Exercise;
    readonly onClose: () => void;
}) {
    const { format, t } = useText('lifting');
    const form = useForm<ExerciseInput, unknown, ExerciseValues>({
        defaultValues: {
            equipment: exercise?.equipment ?? '',
            force: exercise?.force ?? '',
            instructions: exercise?.instructions ?? '',
            mechanic: exercise?.mechanic ?? '',
            name: exercise?.name ?? '',
            primaryMuscle: exercise?.primaryMuscle ?? '',
        },
        mode: 'onTouched',
        resolver: zodResolver<ExerciseInput, unknown, ExerciseValues>(
            exerciseFormSchema,
        ),
    });
    const { isPending, run } = useSaveExercise(exercise, onClose);
    return (
        <Dialog
            onOpenChange={(isOpen) => {
                if (!isOpen) onClose();
            }}
            open
        >
            <FormDialog
                form={form}
                onCancel={onClose}
                onSubmit={run}
                pending={isPending}
                submitLabel={t(
                    exercise === undefined ? 'exercises.add' : 'shared.save',
                )}
                title={t(
                    exercise === undefined ? 'exercises.add' : 'exercises.edit',
                )}
            >
                <FormTextField
                    control={form.control}
                    label={t('exercises.name')}
                    name="name"
                    placeholder={t('exercises.namePlaceholder')}
                />
                <FieldRow columns={2}>
                    <ChoiceField
                        control={form.control}
                        label={t('exercises.muscle')}
                        name="primaryMuscle"
                        options={MUSCLE_VALUES.map((value) => ({
                            label: t(`labels.muscles.${value}`),
                            value,
                        })).toSorted(byLabel(format))}
                        placeholder={t('exercises.chooseMuscle')}
                    />
                    <ChoiceField
                        control={form.control}
                        label={t('exercises.equipment')}
                        name="equipment"
                        options={EQUIPMENT_VALUES.map((value) => ({
                            label: t(`labels.equipment.${value}`),
                            value,
                        })).toSorted(byLabel(format))}
                        placeholder={t('exercises.chooseEquipment')}
                    />
                    <ChoiceField
                        control={form.control}
                        label={t('exercises.force')}
                        name="force"
                        options={FORCE_VALUES.map((value) => ({
                            label: t(`exercises.forces.${value}`),
                            value,
                        }))}
                        placeholder={t('exercises.chooseForce')}
                    />
                    <ChoiceField
                        control={form.control}
                        label={t('exercises.mechanic')}
                        name="mechanic"
                        options={MECHANIC_VALUES.map((value) => ({
                            label: t(`exercises.mechanics.${value}`),
                            value,
                        }))}
                        placeholder={t('exercises.chooseMechanic')}
                    />
                </FieldRow>
                <FormControlField
                    control={form.control}
                    isOptional
                    label={t('exercises.instructions')}
                    name="instructions"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <Textarea
                            {...field}
                            aria-describedby={describedBy}
                            aria-invalid={isInvalid}
                            id={id}
                            placeholder={t('exercises.instructionsPlaceholder')}
                            rows={3}
                        />
                    )}
                </FormControlField>
            </FormDialog>
        </Dialog>
    );
}

function byLabel({ collator }: Pick<LocaleFormat, 'collator'>) {
    return (
        first: { readonly label: string },
        second: { readonly label: string },
    ): number => collator.compare(first.label, second.label);
}

function ChoiceField({
    control,
    label,
    name,
    options,
    placeholder,
}: {
    readonly control: Control<ExerciseInput, unknown, ExerciseValues>;
    readonly label: string;
    readonly name: ChoiceName;
    readonly options: readonly FormSelectOption<string>[];
    readonly placeholder: string;
}) {
    return (
        <FormSelectField
            control={control}
            keyOf={String}
            label={label}
            name={name}
            options={options}
            placeholder={placeholder}
        />
    );
}

function useSaveExercise(
    exercise: Exercise | undefined,
    onSaved: () => void,
): {
    readonly isPending: boolean;
    readonly run: (values: ExerciseValues) => void;
} {
    const { t } = useText('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const options = {
        onError: (error: { readonly message: string }) => {
            toast.error(error.message);
        },
        onSuccess: async () => {
            toast.success(
                t(
                    exercise === undefined
                        ? 'exercises.added'
                        : 'exercises.saved',
                ),
            );
            onSaved();
            await queryClient.invalidateQueries(
                api.lifting.exercise.list.pathFilter(),
            );
        },
    };
    const create = useMutation(
        api.lifting.exercise.createCustom.mutationOptions(options),
    );
    const update = useMutation(
        api.lifting.exercise.updateCustom.mutationOptions(options),
    );
    return {
        isPending: create.isPending || update.isPending,
        run: (values) => {
            if (exercise === undefined) create.mutate(values);
            else
                update.mutate({
                    ...values,
                    id: exercise.id,
                    secondaryMuscles: exercise.secondaryMuscles,
                    tags: exercise.tags,
                });
        },
    };
}
