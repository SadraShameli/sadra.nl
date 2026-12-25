'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { useRouter } from '~/lib/i18n/navigation';
import { type CvLanguageOption } from '~/lib/resume';
import { schemaResolver } from '~/lib/schemaResolver';
import { type CvInput, cvInputSchema } from '~/lib/schemas/resume';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { CvEditorActions } from './CvEditorActions';
import { CvEditorFields } from './CvEditorFields';
import { dismissUndo } from './CvListControls';

export function CvEditor({
    cvId,
    initial,
    languageOptions,
}: {
    cvId: null | string;
    initial: CvInput;
    languageOptions: readonly CvLanguageOption[];
}) {
    const t = useTranslations('resume.editor');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const router = useRouter();
    const form = useForm<CvInput>({
        defaultValues: initial,
        resolver: schemaResolver(cvInputSchema),
    });
    useBlockNavigationWhile(form.formState.isDirty);
    useEffect(() => dismissUndo, []);
    const refreshList = () =>
        queryClient.invalidateQueries(api.resume.cvs.list.pathFilter());
    const creationMutation = useMutation(
        api.resume.cvs.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async (cv) => {
                await refreshList();
                toast.success(t('saved', { title: cv.title }));
                router.replace(routes.resume.cv(cv.id));
            },
        }),
    );
    const updateMutation = useMutation(
        api.resume.cvs.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async (cv) => {
                await refreshList();
                toast.success(t('saved', { title: cv.title }));
                form.reset({
                    document: cv.document,
                    locale: cv.locale,
                    title: cv.title,
                });
            },
        }),
    );
    const isPending = creationMutation.isPending || updateMutation.isPending;

    return (
        <form
            className="flex flex-col gap-6"
            noValidate
            onSubmit={form.handleSubmit(
                (values) => {
                    dismissUndo();
                    if (cvId === null) creationMutation.mutate(values);
                    else {
                        updateMutation.mutate({
                            document: values.document,
                            id: cvId,
                            title: values.title,
                        });
                    }
                },
                () => toast.error(t('invalid')),
            )}
        >
            <CvEditorFields
                form={form}
                isLanguageFixed={cvId !== null}
                languageOptions={languageOptions}
            />

            <CvEditorActions
                cvId={cvId}
                isDirty={form.formState.isDirty}
                isPending={isPending}
                onCancel={() => {
                    dismissUndo();
                    form.reset();
                }}
            />
        </form>
    );
}
