'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
    BlockableLink,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { useRouter } from '~/lib/i18n/navigation';
import { type CvLanguageOption } from '~/lib/resume';
import { schemaResolver } from '~/lib/schemaResolver';
import { type CvInput, cvInputSchema, RESUME_NAME } from '~/lib/schemas/resume';
import { routes, withQuery } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { CvEditorFields } from './CvEditorFields';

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
            className="flex flex-col gap-4"
            noValidate
            onSubmit={form.handleSubmit(
                (values) => {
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

            <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
                {cvId !== null && (
                    <Button asChild type="button" variant="ghost">
                        <a
                            href={withQuery(routes.resume.pdf(RESUME_NAME), {
                                cv: cvId,
                            })}
                            rel="noopener noreferrer"
                            target="_blank"
                        >
                            <FileText />
                            {t('viewSavedPdf')}
                        </a>
                    </Button>
                )}
                <div className="ms-auto flex items-center gap-2">
                    <Button asChild type="button" variant="outline">
                        <BlockableLink href={routes.resume.index}>
                            {t('back')}
                        </BlockableLink>
                    </Button>
                    <Button disabled={isPending} type="submit">
                        {t(isPending ? 'saving' : 'save')}
                    </Button>
                </div>
            </div>
        </form>
    );
}
