'use client';

import { type LanguageCode } from 'iso-639-1';
import { useTranslations } from 'next-intl';
import { useId, useMemo } from 'react';
import { Controller, useFieldArray, type UseFormReturn } from 'react-hook-form';

import { SearchCombobox } from '~/app/[locale]/(dashboard)/profile/accounting/_components/SearchCombobox';
import { useResumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/useResumeEditorFormat';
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

const COMMON_LANGUAGE_CODES: readonly LanguageCode[] = [
    'nl',
    'en',
    'de',
    'fr',
    'es',
    'it',
    'pt',
    'pl',
    'tr',
    'ar',
    'fa',
];

export function CvLanguageList({
    form,
    languageOptions,
    path,
}: {
    form: UseFormReturn<CvInput>;
    languageOptions: readonly CvLanguageOption[];
    path: CvSectionPath;
}) {
    const t = useTranslations('resume.editor.languages');
    const languages = useFieldArray({
        control: form.control,
        name: `${path}.languages`,
    });

    return (
        <CvSortableList
            addLabel={t('add')}
            fields={languages.fields}
            itemNoun={t('language')}
            onAdd={() =>
                languages.append({
                    code: NEW_LANGUAGE_CODE,
                    level: CvLanguageLevel.Professional,
                })
            }
            onMove={languages.move}
            onRemove={(index) => {
                const removed = form.getValues(`${path}.languages.${index}`);
                languages.remove(index);
                return () =>
                    languages.insert(index, removed, { shouldFocus: false });
            }}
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

function commonFirst(languages: readonly CvLanguageOption[]) {
    const placeOf = ({ code }: CvLanguageOption) => {
        const place = COMMON_LANGUAGE_CODES.indexOf(code);
        return place === -1 ? COMMON_LANGUAGE_CODES.length : place;
    };
    return languages
        .toSorted((one, other) => placeOf(one) - placeOf(other))
        .map(({ code, name }) => ({ id: code, label: name }));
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
    const t = useTranslations('resume.editor.languages');
    const { format } = useResumeEditorFormat();
    const options = useMemo(
        () => commonFirst(languageOptions),
        [languageOptions],
    );
    const languageId = useId();
    const levelId = useId();
    return (
        <div className="grid gap-4 md:grid-cols-2">
            <Controller
                control={form.control}
                name={`${path}.languages.${index}.code`}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={languageId}>
                            {t('language')}
                        </FieldLabel>
                        <SearchCombobox
                            emptyText={t('noLanguage')}
                            id={languageId}
                            isInvalid={fieldState.invalid}
                            onChange={({ id }) => field.onChange(id)}
                            options={options}
                            placeholder={t('language')}
                            ref={field.ref}
                            searchText={t('searchLanguage')}
                            value={
                                options.find(({ id }) => id === field.value) ??
                                null
                            }
                        />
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
                        <FieldLabel htmlFor={levelId}>{t('level')}</FieldLabel>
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
                                        {format.languageLevel(level)}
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
