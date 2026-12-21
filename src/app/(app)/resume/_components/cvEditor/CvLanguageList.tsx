'use client';

import { type LanguageCode } from 'iso-639-1';
import { useId } from 'react';
import { Controller, useFieldArray, type UseFormReturn } from 'react-hook-form';

import { RESUME_EDITOR_FORMAT } from '~/app/(app)/resume/_components/resumeEditorFormat';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { type CvLanguageOption } from '~/lib/resume';
import {
    CV_LANGUAGE_LEVELS,
    type CvInput,
    CvLanguageLevel,
} from '~/lib/schemas/resume';

import { type CvSectionPath } from './cvPaths';
import { CvSortableList, CvSortableVariant } from './CvSortableList';

const NEW_LANGUAGE_CODE: LanguageCode = 'en';

export function CvLanguageList({
    form,
    languageOptions,
    path,
}: {
    form: UseFormReturn<CvInput>;
    languageOptions: readonly CvLanguageOption[];
    path: CvSectionPath;
}) {
    const languages = useFieldArray({
        control: form.control,
        name: `${path}.languages`,
    });

    return (
        <CvSortableList
            addLabel="Add language"
            fields={languages.fields}
            itemNoun="Language"
            onAdd={() =>
                languages.append({
                    code: NEW_LANGUAGE_CODE,
                    level: CvLanguageLevel.Professional,
                })
            }
            onMove={languages.move}
            onRemove={languages.remove}
            renderItem={(_, index) => (
                <LanguageFields
                    form={form}
                    index={index}
                    languageOptions={languageOptions}
                    path={path}
                />
            )}
            variant={CvSortableVariant.Card}
        />
    );
}

function LanguageFields({
    form,
    index,
    languageOptions,
    path,
}: {
    form: UseFormReturn<CvInput>;
    index: number;
    languageOptions: readonly CvLanguageOption[];
    path: CvSectionPath;
}) {
    const languageId = useId();
    const levelId = useId();
    return (
        <div className="grid gap-4 md:grid-cols-2">
            <Controller
                control={form.control}
                name={`${path}.languages.${index}.code`}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={languageId}>Language</FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={languageId}
                                ref={field.ref}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {languageOptions.map(({ code, name }) => (
                                    <SelectItem key={code} value={code}>
                                        {name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {fieldState.error?.message !== undefined && (
                            <FieldError>{fieldState.error.message}</FieldError>
                        )}
                    </Field>
                )}
            />
            <Controller
                control={form.control}
                name={`${path}.languages.${index}.level`}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={levelId}>Level</FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={levelId}
                                ref={field.ref}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {CV_LANGUAGE_LEVELS.map((level) => (
                                    <SelectItem key={level} value={level}>
                                        {RESUME_EDITOR_FORMAT.languageLevel(
                                            level,
                                        )}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {fieldState.error?.message !== undefined && (
                            <FieldError>{fieldState.error.message}</FieldError>
                        )}
                    </Field>
                )}
            />
        </div>
    );
}
