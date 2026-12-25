'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { Button } from '~/components/ui/button';
import { Dialog } from '~/components/ui/dialog';
import { errorText } from '~/lib/i18n/ErrorText';
import { useText } from '~/lib/i18n/useText';
import { type ExerciseNames } from '~/lib/lifting/exerciseNames';
import {
    type ExerciseDraft,
    exerciseProblems,
    hasExerciseProblem,
} from '~/lib/lifting/programs/ProgramDraft';
import { formNameSchema } from '~/lib/schemas/formText';
import { useTRPC } from '~/trpc/react';

import { ExerciseListEditor } from './ExerciseListEditor';
import {
    type RoutineBlocks,
    routineBlocksOf,
    routineExercisesOf,
} from './routineExercises';

export interface EditedRoutine {
    readonly blocks: RoutineBlocks;
    readonly id: string;
    readonly name: string;
}

const NAME_LIMIT = 128;
const NO_BLOCKS: RoutineBlocks = [];

const routineFormSchema = z.object({
    exercises: z
        .custom<readonly ExerciseDraft[]>()
        .refine(
            (exercises) =>
                exercises.length > 0 &&
                exercises.every(
                    (exercise) =>
                        !hasExerciseProblem(
                            exerciseProblems(exercise, { isRoutine: true }),
                        ),
                ),
            { error: errorText('lifting.programDaysIncomplete') },
        ),
    name: formNameSchema(NAME_LIMIT),
});

export function AddRoutineButton() {
    const { t } = useText('lifting');
    const [isOpen, setIsOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setIsOpen(true)} type="button">
                <Plus />
                {t('routines.add')}
            </Button>
            {isOpen && (
                <RoutineDialog names={{}} onClose={() => setIsOpen(false)} />
            )}
        </>
    );
}

export function RoutineDialog({
    names,
    onClose,
    routine,
}: {
    readonly names: ExerciseNames;
    readonly onClose: () => void;
    readonly routine?: EditedRoutine;
}) {
    const { t } = useText('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const stored = routine?.blocks ?? NO_BLOCKS;
    const form = useForm<z.infer<typeof routineFormSchema>>({
        defaultValues: {
            exercises: routineExercisesOf(stored, names),
            name: routine?.name ?? '',
        },
        resolver: zodResolver(routineFormSchema),
    });
    const exercises = useWatch({ control: form.control, name: 'exercises' });
    const { isSubmitted } = form.formState;
    const options = {
        onError: (error: { readonly message: string }) => {
            toast.error(error.message);
        },
        onSuccess: async () => {
            toast.success(
                t(routine === undefined ? 'routines.added' : 'routines.saved'),
            );
            onClose();
            await queryClient.invalidateQueries(
                api.lifting.routine.list.pathFilter(),
            );
        },
    };
    const create = useMutation(
        api.lifting.routine.create.mutationOptions(options),
    );
    const update = useMutation(
        api.lifting.routine.update.mutationOptions(options),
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
                onSubmit={(values) => {
                    const input = {
                        blocks: routineBlocksOf(values.exercises, stored),
                        name: values.name,
                    };
                    if (routine === undefined) create.mutate(input);
                    else update.mutate({ ...input, id: routine.id });
                }}
                pending={create.isPending || update.isPending}
                submitLabel={t(
                    routine === undefined ? 'routines.add' : 'shared.save',
                )}
                title={t(
                    routine === undefined ? 'routines.add' : 'routines.edit',
                )}
            >
                <FormTextField
                    control={form.control}
                    label={t('routines.name')}
                    name="name"
                    placeholder={t('routines.namePlaceholder')}
                />
                <ExerciseListEditor
                    exercises={exercises}
                    isRoutine
                    isShowingProblems={isSubmitted}
                    onChange={(next) =>
                        form.setValue('exercises', next, {
                            shouldDirty: true,
                            shouldValidate: isSubmitted,
                        })
                    }
                />
            </FormDialog>
        </Dialog>
    );
}
