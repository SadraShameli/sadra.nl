'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ListPlus } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import {
    setResultText,
    setTypeText,
    type SetUnits,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/setText';
import { NumberStepper } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/NumberStepper';
import {
    deleteRowAction,
    RowActionKind,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { ClockDuration } from '~/lib/lifting/format';
import { cn } from '~/lib/utilities';

import {
    type LoggedSet,
    setFormSchema,
    type SetFormValues,
    setFormValuesOf,
    type SetValues,
    setValuesOf,
} from './setForm';

type SetField = keyof SetFormValues;

const WEIGHT_STEP_KG = 2.5;
const WEIGHT_STEP_LB = 5;

const LIFT_FIELDS: readonly SetField[] = ['weight', 'reps', 'rpe'];
const CARDIO_FIELDS: readonly SetField[] = ['distance', 'duration', 'rpe'];
const ALL_FIELDS: readonly SetField[] = [
    'weight',
    'reps',
    'rpe',
    'rir',
    'tempo',
    'distance',
    'duration',
];

export const SET_GRID_CLASS =
    'grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_3.25rem] gap-2 md:grid-cols-[8rem_10.5rem_8.5rem_5rem_auto]';

export function SetRow({
    exerciseName,
    isBusy,
    isCardio,
    onDelete,
    onSave,
    onUnsavedChange,
    set,
    unitDistance,
    unitWeight,
}: SetUnits & {
    readonly exerciseName: string;
    readonly isBusy: boolean;
    readonly isCardio: boolean;
    readonly onDelete: () => void;
    readonly onSave: (values: SetValues) => Promise<boolean>;
    readonly onUnsavedChange: (setId: string, isUnsaved: boolean) => void;
    readonly set: LoggedSet;
}) {
    const text = useText('lifting');
    const { t } = text;
    const errorTextOf = useErrorText();
    const units = { unitDistance, unitWeight };
    const form = useForm<SetFormValues>({
        defaultValues: setFormValuesOf(set, units),
        resolver: zodResolver(setFormSchema),
    });
    const [hasAllFields, setHasAllFields] = useState(false);
    const { defaultValues, errors, isDirty } = form.formState;
    const isUnsaved = isDirty && set.completedAt !== null;
    useEffect(() => {
        onUnsavedChange(set.id, isUnsaved);
        return () => onUnsavedChange(set.id, false);
    }, [isUnsaved, onUnsavedChange, set.id]);
    const mainFields = isCardio ? CARDIO_FIELDS : LIFT_FIELDS;
    const extraFields = ALL_FIELDS.filter(
        (name) =>
            !mainFields.includes(name) &&
            (hasAllFields ||
                !['', undefined].includes(defaultValues?.[name]) ||
                errors[name] !== undefined),
    );
    const wrongFields = ALL_FIELDS.filter((name) => errors[name] !== undefined);
    const kind = setTypeText(text, set.type);
    const setName = [t('shared.setNumber', { order: set.order }), kind]
        .filter((part) => part !== null)
        .join(', ');

    const save = form.handleSubmit(async (values) => {
        if (!(await onSave(setValuesOf(values, set, units)))) return;
        const typed = form.getValues();
        form.reset(values);
        for (const name of ALL_FIELDS) {
            if (typed[name] !== values[name])
                form.setValue(name, typed[name], { shouldDirty: true });
        }
    });

    const fieldLabels: Readonly<Record<SetField, string>> = {
        distance: t('log.distance', { unit: unitDistance }),
        duration: t('log.duration'),
        reps: t('shared.reps'),
        rir: 'RIR',
        rpe: 'RPE',
        tempo: t('log.tempo'),
        weight: t('log.weight', { unit: unitWeight }),
    };

    const fieldOf = (name: SetField, labelClassName?: string) => {
        const id = `set-${set.id}-${name}`;
        return (
            <Controller
                control={form.control}
                key={name}
                name={name}
                render={({ field, fieldState: { invalid } }) => (
                    <Field className="min-w-0 gap-1" data-invalid={invalid}>
                        <FieldLabel className={labelClassName} htmlFor={id}>
                            {fieldLabels[name]}
                        </FieldLabel>
                        <SetFieldInput
                            describedBy={invalid ? `${id}-error` : undefined}
                            id={id}
                            isInvalid={invalid}
                            label={fieldLabels[name]}
                            name={name}
                            onBlur={field.onBlur}
                            onChange={field.onChange}
                            step={
                                unitWeight === 'kg'
                                    ? WEIGHT_STEP_KG
                                    : WEIGHT_STEP_LB
                            }
                            value={field.value}
                        />
                    </Field>
                )}
            />
        );
    };

    return (
        <form
            aria-label={setName}
            className={cn(SET_GRID_CLASS, 'items-start py-3 md:py-2')}
            noValidate
            onSubmit={(event) => void save(event)}
        >
            <span className="flex h-10 items-center gap-2 text-sm md:h-9">
                <span className="min-w-4 font-semibold tabular-nums">
                    {set.order}
                </span>
                {kind !== null && (
                    <span className="text-muted-foreground">{kind}</span>
                )}
            </span>
            {mainFields.map((name) => fieldOf(name, 'md:sr-only'))}
            {extraFields.length > 0 && (
                <div className="col-span-full grid grid-cols-2 gap-2 md:order-1 md:max-w-160 md:grid-cols-4 md:pl-34">
                    {extraFields.map((name) => fieldOf(name))}
                </div>
            )}
            {wrongFields.length > 0 && (
                <div className="col-span-full flex flex-col gap-0.5 md:order-2 md:pl-34">
                    {wrongFields.map((name) => (
                        <FieldError
                            id={`set-${set.id}-${name}-error`}
                            key={name}
                        >
                            {`${fieldLabels[name]}: ${errorTextOf(errors[name]?.message ?? '')}`}
                        </FieldError>
                    ))}
                </div>
            )}
            <div className="col-span-2 col-start-2 row-start-1 flex items-center justify-self-end md:col-span-1 md:col-start-5 md:justify-self-start">
                <SaveSetButton
                    isBusy={isBusy}
                    isChanged={isDirty}
                    isDone={set.completedAt !== null}
                />
                <RowActionsMenu
                    actions={[
                        {
                            icon: ListPlus,
                            kind: RowActionKind.Select,
                            label: t(
                                hasAllFields
                                    ? 'log.fewerFields'
                                    : 'log.moreFields',
                            ),
                            onSelect: () => setHasAllFields(!hasAllFields),
                        },
                        deleteRowAction({
                            description: t('log.deleteSetDescription', {
                                result:
                                    setResultText(text, set, units) ??
                                    t('log.emptySet'),
                            }),
                            onDelete,
                            title: t('log.deleteSetTitle', {
                                exercise: exerciseName,
                                set: setName,
                            }),
                        }),
                    ]}
                    label={setName}
                />
            </div>
        </form>
    );
}

function SaveSetButton({
    isBusy,
    isChanged,
    isDone,
}: {
    readonly isBusy: boolean;
    readonly isChanged: boolean;
    readonly isDone: boolean;
}): ReactNode {
    const { t } = useText('lifting');
    if (isDone && isChanged) {
        return (
            <Button className="w-20 px-2" disabled={isBusy} type="submit">
                {t('shared.save')}
            </Button>
        );
    }
    return isDone ? (
        <span
            aria-label={t('log.setDone')}
            className="flex h-10 w-20 items-center justify-center rounded-md bg-primary text-primary-foreground md:h-9"
            data-slot="set-done"
            role="img"
        >
            <Check aria-hidden className="size-4" />
        </span>
    ) : (
        <Button
            aria-label={t('log.completeSet')}
            className="w-20"
            disabled={isBusy}
            type="submit"
            variant="outline"
        >
            <Check />
        </Button>
    );
}

function SetFieldInput({
    describedBy,
    id,
    isInvalid,
    label,
    name,
    onBlur,
    onChange,
    step,
    value,
}: {
    readonly describedBy: string | undefined;
    readonly id: string;
    readonly isInvalid: boolean;
    readonly label: string;
    readonly name: SetField;
    readonly onBlur: () => void;
    readonly onChange: (value: string) => void;
    readonly step: number;
    readonly value: string;
}) {
    const shared = {
        'aria-describedby': describedBy,
        'aria-invalid': isInvalid,
        autoComplete: 'off',
        className: 'px-2 tabular-nums md:px-3',
        id,
        value,
    };
    switch (name) {
        case 'distance':
        case 'rir':
        case 'rpe': {
            return (
                <TypedNumberInput
                    {...shared}
                    inputMode="decimal"
                    onBlur={onBlur}
                    onChange={onChange}
                />
            );
        }
        case 'duration': {
            return (
                <Input
                    {...shared}
                    onBlur={() => {
                        const seconds = ClockDuration.read(value);
                        if (seconds !== null)
                            onChange(ClockDuration.write(seconds));
                        onBlur();
                    }}
                    onChange={(event) => onChange(event.target.value)}
                />
            );
        }
        case 'reps':
        case 'weight': {
            return (
                <NumberStepper
                    describedBy={describedBy}
                    id={id}
                    isInvalid={isInvalid}
                    label={label}
                    onChange={onChange}
                    step={name === 'reps' ? 1 : step}
                    value={value}
                />
            );
        }
        case 'tempo': {
            return (
                <Input
                    {...shared}
                    onBlur={onBlur}
                    onChange={(event) => onChange(event.target.value)}
                />
            );
        }
    }
}
