'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addMonths, startOfDay } from 'date-fns';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormDialog } from '~/components/FormDialog';
import {
    FormControlField,
    FormNumberField,
    FormSelectField,
} from '~/components/FormFields';
import { LoadNotice } from '~/components/LoadedContent';
import { Button } from '~/components/ui/button';
import { Dialog, DialogTrigger } from '~/components/ui/dialog';
import { FieldRow } from '~/components/ui/field';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { useToday } from '~/components/useToday';
import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import { calendarWeekStart } from '~/lib/lifting/localWeek';
import {
    type CreateGoalInput,
    goalFormSchema,
    type GoalFormValues,
} from '~/lib/lifting/schemas';
import {
    EXERCISE_GOAL_KINDS,
    GOAL_KIND_VALUES,
    type GoalKind,
    WEIGHT_GOAL_KINDS,
} from '~/lib/lifting/types';
import { localIsoDate } from '~/lib/localDate';
import { useTRPC } from '~/trpc/react';

import { INITIAL_EXERCISES } from './initialQueries';

const EXAMPLE_TARGETS: Readonly<Record<GoalKind, number>> = {
    bodyweight: 80,
    onerepmax: 100,
    rep_pr: 10,
    streak: 12,
    volume: 100_000,
    weekly_frequency: 3,
};

const EXAMPLE_MONTHS_AHEAD = 3;

const EMPTY_GOAL: GoalFormValues = {
    exerciseId: null,
    kind: null,
    targetDate: null,
    targetValue: NaN,
};

export function AddGoal() {
    const { t } = useText('lifting');
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Dialog onOpenChange={setIsOpen} open={isOpen}>
            <DialogTrigger asChild>
                <Button type="button">
                    <Plus />
                    {t('goals.add')}
                </Button>
            </DialogTrigger>
            {isOpen && <GoalDialog onClose={() => setIsOpen(false)} />}
        </Dialog>
    );
}

function GoalDialog({ onClose }: { readonly onClose: () => void }) {
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const today = useToday();
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight;
    const form = useForm<GoalFormValues, unknown, CreateGoalInput>({
        defaultValues: EMPTY_GOAL,
        resolver: zodResolver(goalFormSchema),
    });
    const kind = useWatch({ control: form.control, name: 'kind' });
    const needsExercise = kind !== null && EXERCISE_GOAL_KINDS.has(kind);
    const exercises = useQuery(
        api.lifting.exercise.list.queryOptions(INITIAL_EXERCISES),
    );
    const create = useMutation(
        api.lifting.goal.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('goals.created'));
                onClose();
                await queryClient.invalidateQueries(
                    api.lifting.goal.pathFilter(),
                );
            },
        }),
    );
    const scale =
        kind !== null && unitWeight && WEIGHT_GOAL_KINDS.has(kind)
            ? WeightUnit.toDisplay(1, unitWeight)
            : 1;
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={(values) => create.mutate(values)}
            pending={create.isPending}
            submitDisabled={unitWeight === undefined}
            submitLabel={t('goals.add')}
            title={t('goals.add')}
        >
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <FieldRow>
                <FormSelectField
                    control={form.control}
                    keyOf={(value) => value ?? ''}
                    label={t('shared.kind')}
                    name="kind"
                    onValueChange={() => {
                        form.resetField('targetValue');
                        form.resetField('exerciseId');
                    }}
                    options={GOAL_KIND_VALUES.map((value) => ({
                        label: t(`labels.goalKinds.${value}`),
                        value,
                    }))}
                    placeholder={t('goals.chooseKind')}
                />
                <FormNumberField
                    control={form.control}
                    isDisabled={kind === null}
                    isInteger={kind !== null && !WEIGHT_GOAL_KINDS.has(kind)}
                    label={
                        kind === null
                            ? t('goals.target')
                            : t(`goals.targets.${kind}`, {
                                  unit: unitWeight ?? '',
                              })
                    }
                    name="targetValue"
                    placeholder={
                        kind === null
                            ? undefined
                            : format.count(EXAMPLE_TARGETS[kind] * scale)
                    }
                    scale={scale}
                />
            </FieldRow>
            {needsExercise && (
                <>
                    <LoadNotice noun={t('exercises.noun')} query={exercises} />
                    <FormSelectField
                        control={form.control}
                        isDisabled={exercises.data === undefined}
                        keyOf={(value) => value ?? ''}
                        label={t('shared.exercise')}
                        name="exerciseId"
                        options={(exercises.data ?? []).map(({ id, name }) => ({
                            label: name,
                            value: id,
                        }))}
                        placeholder={t('goals.chooseExercise')}
                    />
                </>
            )}
            <FormControlField
                control={form.control}
                isOptional
                label={t('goals.targetDate')}
                name="targetDate"
            >
                {({ describedBy, field, id, isInvalid }) => (
                    <IsoDatePicker
                        aria-describedby={describedBy}
                        aria-invalid={isInvalid}
                        id={id}
                        min={today && localIsoDate(startOfDay(today))}
                        name={field.name}
                        onBlur={field.onBlur}
                        onChange={(date) =>
                            field.onChange(date === '' ? null : date)
                        }
                        placeholder={
                            today &&
                            format.date(addMonths(today, EXAMPLE_MONTHS_AHEAD))
                        }
                        ref={field.ref}
                        value={field.value}
                        weekStartsOn={calendarWeekStart(
                            settings.data?.weekStart,
                        )}
                    />
                )}
            </FormControlField>
        </FormDialog>
    );
}
