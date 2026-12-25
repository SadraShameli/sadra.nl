'use client';

import { Controller, type UseFormReturn } from 'react-hook-form';

import { FieldError } from '~/components/ui/field';
import {
    TagsInput,
    TagsInputInput,
    TagsInputItem,
    TagsInputLabel,
    TagsInputList,
} from '~/components/ui/tags-input';
import { type CvInput } from '~/lib/schemas/resume';

import { type CvTagsPath } from './cvPaths';

const TAG_DELIMITER = '\n';

export function CvTagsField({
    form,
    label,
    name,
    placeholder,
}: {
    form: UseFormReturn<CvInput>;
    label: string;
    name: CvTagsPath;
    placeholder: string;
}) {
    return (
        <Controller
            control={form.control}
            name={name}
            render={({ field, fieldState }) => {
                const message =
                    fieldState.error?.message ??
                    fieldState.error?.root?.message;
                return (
                    <TagsInput
                        addOnPaste
                        blurBehavior="add"
                        className="w-full gap-2"
                        delimiter={TAG_DELIMITER}
                        onValueChange={field.onChange}
                        value={field.value}
                    >
                        <TagsInputLabel>{label}</TagsInputLabel>
                        <TagsInputList>
                            {field.value.map((item) => (
                                <TagsInputItem key={item} value={item}>
                                    {item}
                                </TagsInputItem>
                            ))}
                            <TagsInputInput
                                aria-invalid={fieldState.invalid}
                                onBlur={field.onBlur}
                                placeholder={placeholder}
                                ref={field.ref}
                            />
                        </TagsInputList>
                        {message !== undefined && (
                            <FieldError>{message}</FieldError>
                        )}
                    </TagsInput>
                );
            }}
        />
    );
}
