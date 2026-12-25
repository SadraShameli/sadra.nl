'use client';

import {
    type Control,
    type FieldPathByValue,
    type FieldValues,
} from 'react-hook-form';

import { FormControlField } from '~/components/FormFields';
import { TypedNumberInput } from '~/components/TypedNumberInput';

export function WeightField<
    TFieldValues extends FieldValues,
    TTransformedValues,
>({
    control,
    label,
    name,
    placeholder,
}: {
    readonly control: Control<TFieldValues, unknown, TTransformedValues>;
    readonly label: string;
    readonly name: FieldPathByValue<TFieldValues, string>;
    readonly placeholder: string;
}) {
    return (
        <FormControlField
            control={control}
            isOptional
            label={label}
            name={name}
        >
            {({ describedBy, field, id, isInvalid }) => (
                <TypedNumberInput
                    aria-describedby={describedBy}
                    aria-invalid={isInvalid}
                    autoComplete="off"
                    id={id}
                    inputMode="decimal"
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={field.onChange}
                    placeholder={placeholder}
                    ref={field.ref}
                    value={String(field.value)}
                />
            )}
        </FormControlField>
    );
}
