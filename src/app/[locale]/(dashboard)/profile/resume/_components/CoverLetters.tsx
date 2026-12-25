'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import { useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormDialog } from '~/components/FormDialog';
import { FormSelectField } from '~/components/FormFields';
import { LoadedContent } from '~/components/LoadedContent';
import { editRowAction } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { Dialog } from '~/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { type Locale } from '~/lib/i18n/Locale';
import { useText } from '~/lib/i18n/useText';
import { ResumePdfKind } from '~/lib/resume';
import { schemaResolver } from '~/lib/schemaResolver';
import {
    type CoverLetterInput,
    coverLetterInputSchema,
} from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import {
    deleteDocumentRowActions,
    duplicateRowAction,
    ResumeDocumentList,
    ResumePdfParameter,
} from './ResumeDocumentList';
import { useResumeEditorFormat } from './useResumeEditorFormat';

const RichTextEditor = dynamic(
    async () => {
        const editor = await import('~/components/RichTextEditor');
        return editor.RichTextEditor;
    },
    {
        loading: () => (
            <div
                aria-busy="true"
                className="min-h-90 w-full rounded-md border border-line"
            />
        ),
    },
);

type CoverLetter = RouterOutputs['resume']['coverLetters']['addLanguage'];

const EMPTY_LETTER: Omit<CoverLetterInput, 'locale'> = {
    body: plainRichTextDocument(''),
    company: '',
    title: '',
};

export function CoverLetters({ resumeName }: { resumeName: string }) {
    type LetterDialogState = null | { letter: CoverLetter | null };
    const api = useTRPC();
    const queryClient = useQueryClient();
    const lettersQuery = useQuery(api.resume.coverLetters.list.queryOptions());
    const [dialog, setDialog] = useState<LetterDialogState>(null);
    const locale = useLocale();
    const text = useText('resume');
    const { t } = text;
    const refresh = () =>
        queryClient.invalidateQueries(
            api.resume.coverLetters.list.pathFilter(),
        );
    const mutationError = {
        onError: (error: { message: string }) => toast.error(error.message),
    };
    const languageAdditionMutation = useMutation(
        api.resume.coverLetters.addLanguage.mutationOptions({
            ...mutationError,
            onSuccess: async (letter) => {
                await refresh();
                setDialog({ letter });
            },
        }),
    );
    const duplicateMutation = useMutation(
        api.resume.coverLetters.duplicate.mutationOptions({
            ...mutationError,
            onSuccess: async ([letter]) => {
                await refresh();
                if (letter !== undefined) {
                    toast.success(
                        t('documents.copied', { title: letter.title }),
                    );
                }
            },
        }),
    );
    const deletionMutation = useMutation(
        api.resume.coverLetters.delete.mutationOptions({
            ...mutationError,
            onSuccess: refresh,
        }),
    );
    const languageDeletionMutation = useMutation(
        api.resume.coverLetters.deleteLanguage.mutationOptions({
            ...mutationError,
            onSuccess: refresh,
        }),
    );
    const letters = lettersQuery.data ?? [];
    const isPendingFor = (ids: readonly string[]) =>
        [deletionMutation, languageDeletionMutation].some(
            (mutation) =>
                mutation.isPending && ids.includes(mutation.variables.id),
        );

    return (
        <ToolPanel
            actions={
                <Button
                    onClick={() => setDialog({ letter: null })}
                    variant="outline"
                >
                    <Plus />
                    {t('coverLetters.new')}
                </Button>
            }
            title={t('coverLetters.title')}
        >
            <LoadedContent noun={t('coverLetters.noun')} query={lettersQuery}>
                <ResumeDocumentList
                    emptyTitle={t('coverLetters.emptyTitle')}
                    isAddingLanguage={languageAdditionMutation.isPending}
                    isLoading={lettersQuery.isPending}
                    items={letters.map(({ id, versions }) => ({
                        actionsOf: ({
                            languageAddition,
                            version,
                            versions: rowVersions,
                        }) => [
                            ...(version.isReadable
                                ? [
                                      editRowAction(() => {
                                          const letter = versions.find(
                                              (candidate) =>
                                                  candidate.id === version.id,
                                          );
                                          if (letter?.body) {
                                              setDialog({
                                                  letter: {
                                                      ...letter,
                                                      body: letter.body,
                                                  },
                                              });
                                          }
                                      }),
                                  ]
                                : []),
                            ...(languageAddition === null
                                ? []
                                : [languageAddition]),
                            ...(version.isReadable
                                ? [
                                      duplicateRowAction(text, {
                                          isDisabled:
                                              duplicateMutation.isPending,
                                          onDuplicate: () =>
                                              duplicateMutation.mutate({
                                                  id: version.id,
                                              }),
                                      }),
                                  ]
                                : []),
                            ...deleteDocumentRowActions(text, {
                                kind: ResumePdfKind.CoverLetter,
                                onDelete: () =>
                                    deletionMutation.mutate({ id: version.id }),
                                onDeleteLanguage: () =>
                                    languageDeletionMutation.mutate({
                                        id: version.id,
                                    }),
                                version,
                                versions: rowVersions,
                            }),
                        ],
                        id,
                        isPending: isPendingFor(
                            versions.map((letter) => letter.id),
                        ),
                        versions: versions.map((letter) => ({
                            id: letter.id,
                            isReadable: letter.body !== null,
                            locale: letter.locale,
                            subtitle: letter.company,
                            title: letter.title,
                        })),
                    }))}
                    locale={locale}
                    onAddLanguage={(id, locale) =>
                        languageAdditionMutation.mutate({ id, locale })
                    }
                    parameter={ResumePdfParameter.CoverLetter}
                    resumeName={resumeName}
                />
            </LoadedContent>

            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setDialog(null);
                }}
                open={dialog !== null}
            >
                {dialog !== null && (
                    <CoverLetterForm
                        letter={dialog.letter}
                        newLetterLocale={locale}
                        onClose={() => setDialog(null)}
                        onSaved={refresh}
                    />
                )}
            </Dialog>
        </ToolPanel>
    );
}

function CoverLetterForm({
    letter,
    newLetterLocale,
    onClose,
    onSaved,
}: {
    letter: CoverLetter | null;
    newLetterLocale: Locale;
    onClose: () => void;
    onSaved: () => Promise<void>;
}) {
    const { t } = useText('resume');
    const { format, localeOptions } = useResumeEditorFormat();
    const api = useTRPC();
    const formId = useId();
    const form = useForm<CoverLetterInput>({
        defaultValues:
            letter === null
                ? { ...EMPTY_LETTER, locale: newLetterLocale }
                : {
                      body: letter.body,
                      company: letter.company ?? '',
                      locale: letter.locale,
                      title: letter.title,
                  },
        resolver: schemaResolver(coverLetterInputSchema),
    });
    const mutationCallbacks = {
        onError: (error: { message: string }) => toast.error(error.message),
        onSuccess: async () => {
            await onSaved();
            toast.success(t('coverLetters.saved'));
            onClose();
        },
    };
    const creationMutation = useMutation(
        api.resume.coverLetters.create.mutationOptions(mutationCallbacks),
    );
    const updateMutation = useMutation(
        api.resume.coverLetters.update.mutationOptions(mutationCallbacks),
    );
    const { errors } = form.formState;

    return (
        <FormDialog
            className="md:max-w-3xl"
            form={form}
            onCancel={onClose}
            onSubmit={(values) => {
                if (letter === null) creationMutation.mutate(values);
                else {
                    updateMutation.mutate({
                        body: values.body,
                        company: values.company,
                        id: letter.id,
                        title: values.title,
                    });
                }
            }}
            pending={creationMutation.isPending || updateMutation.isPending}
            submitLabel={t(
                letter === null ? 'coverLetters.create' : 'coverLetters.save',
            )}
            title={
                letter === null
                    ? t('coverLetters.newTitle')
                    : t('coverLetters.editTitle', {
                          language: format.languageName(letter.locale),
                      })
            }
        >
            <div
                className={cn(
                    'grid gap-4',
                    letter === null ? 'md:grid-cols-3' : 'md:grid-cols-2',
                )}
            >
                <Field data-invalid={errors.title !== undefined}>
                    <FieldLabel htmlFor={`${formId}-title`}>
                        {t('coverLetters.titleField')}
                    </FieldLabel>
                    <Input
                        aria-invalid={errors.title !== undefined}
                        id={`${formId}-title`}
                        placeholder={t('coverLetters.titlePlaceholder')}
                        {...form.register('title')}
                    />
                    {errors.title !== undefined && (
                        <FieldError>{errors.title.message}</FieldError>
                    )}
                </Field>
                <Field data-invalid={errors.company !== undefined}>
                    <FieldLabel htmlFor={`${formId}-company`} isOptional>
                        {t('coverLetters.company')}
                    </FieldLabel>
                    <Input
                        aria-invalid={errors.company !== undefined}
                        id={`${formId}-company`}
                        {...form.register('company')}
                    />
                    {errors.company !== undefined && (
                        <FieldError>{errors.company.message}</FieldError>
                    )}
                </Field>
                {letter === null && (
                    <FormSelectField
                        control={form.control}
                        keyOf={(locale) => locale}
                        label={t('documentLanguage')}
                        name="locale"
                        options={localeOptions}
                    />
                )}
            </div>
            <Controller
                control={form.control}
                name="body"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel id={`${formId}-body`}>
                            {t('coverLetters.body')}
                        </FieldLabel>
                        <RichTextEditor
                            className="max-h-[60dvh]"
                            contentClassName="*:min-h-80"
                            isInvalid={fieldState.invalid}
                            labelId={`${formId}-body`}
                            onChange={field.onChange}
                            placeholder={t('coverLetters.bodyPlaceholder')}
                            value={field.value}
                        />
                        {fieldState.error?.message !== undefined && (
                            <FieldError>{fieldState.error.message}</FieldError>
                        )}
                    </Field>
                )}
            />
        </FormDialog>
    );
}
