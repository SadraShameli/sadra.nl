'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import { FormControlField, FormTextField } from '~/components/FormFields';
import { Dialog } from '~/components/ui/dialog';
import { Textarea } from '~/components/ui/textarea';
import { WeightUnit } from '~/lib/lifting/format';
import { type UnitWeight } from '~/lib/lifting/types';
import {
    readWeight,
    weightTextSchema,
    writeWeight,
} from '~/lib/lifting/weightText';
import { tooLongText } from '~/lib/schemas/formText';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { WeightField } from './WeightField';

type EditedWorkout = Pick<
    RouterOutputs['lifting']['workout']['list'][number],
    'bodyweightKg' | 'id' | 'name' | 'notes'
>;

const NAME_LIMIT = 128;
const NOTES_LIMIT = 4000;
const HEAVIEST_KG = 500;
const EXAMPLE_KG = 80;

export function WorkoutEditDialog({
    onClose,
    unitWeight,
    workout,
}: {
    readonly onClose: () => void;
    readonly unitWeight: UnitWeight;
    readonly workout: EditedWorkout;
}) {
    const t = useTranslations('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const schema = useMemo(() => workoutEditSchema(unitWeight), [unitWeight]);
    const form = useForm<
        z.input<typeof schema>,
        unknown,
        z.output<typeof schema>
    >({
        defaultValues: {
            bodyweightKg: writeWeight(workout.bodyweightKg, unitWeight),
            name: workout.name ?? '',
            notes: workout.notes ?? '',
        },
        mode: 'onTouched',
        resolver: zodResolver(schema),
    });
    const update = useMutation(
        api.lifting.workout.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('history.edit.saved'));
                onClose();
                await queryClient.invalidateQueries(
                    api.lifting.workout.list.pathFilter(),
                );
            },
        }),
    );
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
                onSubmit={(values) =>
                    update.mutate({
                        ...values,
                        bodyweightKg: readWeight(
                            values.bodyweightKg,
                            unitWeight,
                            workout.bodyweightKg,
                        ),
                        id: workout.id,
                    })
                }
                pending={update.isPending}
                submitLabel={t('shared.save')}
                title={t('history.edit.title')}
            >
                <FormTextField
                    control={form.control}
                    isOptional
                    label={t('history.edit.name')}
                    name="name"
                    placeholder={t('shared.unnamedWorkout')}
                />
                <WeightField
                    control={form.control}
                    label={t('history.edit.bodyweight', { unit: unitWeight })}
                    name="bodyweightKg"
                    placeholder={String(
                        Math.round(
                            WeightUnit.toDisplay(EXAMPLE_KG, unitWeight),
                        ),
                    )}
                />
                <FormControlField
                    control={form.control}
                    isOptional
                    label={t('history.edit.notes')}
                    name="notes"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <Textarea
                            {...field}
                            aria-describedby={describedBy}
                            aria-invalid={isInvalid}
                            id={id}
                            rows={4}
                        />
                    )}
                </FormControlField>
            </FormDialog>
        </Dialog>
    );
}

function optionalTextSchema(max: number) {
    return z
        .string()
        .trim()
        .max(max, { error: tooLongText(max) })
        .transform((text) => (text === '' ? null : text));
}

function workoutEditSchema(unitWeight: UnitWeight) {
    return z.object({
        bodyweightKg: weightTextSchema(HEAVIEST_KG, unitWeight),
        name: optionalTextSchema(NAME_LIMIT),
        notes: optionalTextSchema(NOTES_LIMIT),
    });
}
