'use client';

import { useId } from 'react';
import { type Path, type UseFormReturn, useFormState } from 'react-hook-form';

import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Textarea } from '~/components/ui/textarea';
import { type CvInput } from '~/lib/schemas/resume';

export function CvTextField({
    className,
    form,
    isLabelHidden = false,
    isMultiline = false,
    label,
    name,
    placeholder,
}: {
    className?: string;
    form: UseFormReturn<CvInput>;
    isLabelHidden?: boolean;
    isMultiline?: boolean;
    label: string;
    name: Path<CvInput>;
    placeholder?: string;
}) {
    const id = useId();
    const formState = useFormState({ control: form.control, name });
    const error = form.getFieldState(name, formState).error;
    const isInvalid = error !== undefined;
    const control = isMultiline ? (
        <Textarea
            aria-invalid={isInvalid}
            className="max-h-[50dvh] min-h-10 md:min-h-9 md:py-1.5"
            id={id}
            placeholder={placeholder}
            {...form.register(name)}
        />
    ) : (
        <Input
            aria-invalid={isInvalid}
            className={className}
            id={id}
            placeholder={placeholder}
            {...form.register(name)}
        />
    );

    return (
        <Field data-invalid={isInvalid}>
            <FieldLabel
                className={isLabelHidden ? 'sr-only' : undefined}
                htmlFor={id}
            >
                {label}
            </FieldLabel>
            {control}
            {error?.message !== undefined && (
                <FieldError>{error.message}</FieldError>
            )}
        </Field>
    );
}
