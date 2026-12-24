'use client';

import { useId } from 'react';
import { Controller, type UseFormReturn } from 'react-hook-form';

import { useIsPagePending } from '~/components/PendingPage';
import { RichTextEditor } from '~/components/RichTextEditor';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { type CvInput } from '~/lib/schemas/resume';

import { type CvRichTextPath } from './cvPaths';

export function CvRichTextField({
    form,
    label,
    name,
}: {
    form: UseFormReturn<CvInput>;
    label: string;
    name: CvRichTextPath;
}) {
    const labelId = useId();
    const isPending = useIsPagePending();

    return (
        <Controller
            control={form.control}
            name={name}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel id={labelId}>{label}</FieldLabel>
                    {isPending ? (
                        <div className="h-34.75 rounded-md border border-line" />
                    ) : (
                        <RichTextEditor
                            className="max-h-[50dvh]"
                            contentClassName="*:min-h-24"
                            isInvalid={fieldState.invalid}
                            labelId={labelId}
                            onChange={field.onChange}
                            value={field.value}
                        />
                    )}
                    {fieldState.error?.message !== undefined && (
                        <FieldError>{fieldState.error.message}</FieldError>
                    )}
                </Field>
            )}
        />
    );
}
