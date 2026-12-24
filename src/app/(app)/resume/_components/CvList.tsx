'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { LoadedContent } from '~/components/LoadedContent';
import { linkRowAction } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ResumeLocale } from '~/lib/schemas/resume';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import {
    deleteDocumentRowActions,
    duplicateRowAction,
    ResumeDocumentList,
    ResumeLocaleSelect,
    ResumePdfParameter,
} from './ResumeDocumentList';

const CV_PANEL_TITLE = 'Curriculum vitae';
const CV_NOUN = 'CV';

export function CvList({ resumeName }: { resumeName: string }) {
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [locale, setLocale] = useState(ResumeLocale.English);
    const cvsQuery = useQuery(api.resume.cvs.list.queryOptions());
    const refresh = () =>
        queryClient.invalidateQueries(api.resume.cvs.list.pathFilter());
    const mutationError = {
        onError: (error: { message: string }) => toast.error(error.message),
    };
    const languageAdditionMutation = useMutation(
        api.resume.cvs.addLanguage.mutationOptions({
            ...mutationError,
            onSuccess: async (cv) => {
                await refresh();
                router.push(routes.resume.cv(cv.id));
            },
        }),
    );
    const duplicateMutation = useMutation(
        api.resume.cvs.duplicate.mutationOptions({
            ...mutationError,
            onSuccess: async ([cv]) => {
                await refresh();
                if (cv !== undefined) toast.success(`Made ${cv.title}`);
            },
        }),
    );
    const deletionMutation = useMutation(
        api.resume.cvs.delete.mutationOptions({
            ...mutationError,
            onSuccess: refresh,
        }),
    );
    const languageDeletionMutation = useMutation(
        api.resume.cvs.deleteLanguage.mutationOptions({
            ...mutationError,
            onSuccess: refresh,
        }),
    );
    const cvs = cvsQuery.data ?? [];
    const isPendingFor = (ids: readonly string[]) =>
        [deletionMutation, languageDeletionMutation].some(
            (mutation) =>
                mutation.isPending && ids.includes(mutation.variables.id),
        );

    return (
        <ToolPanel
            actions={
                <>
                    <ResumeLocaleSelect
                        onValueChange={setLocale}
                        value={locale}
                    />
                    <Button asChild variant="outline">
                        <Link href={routes.resume.cvNew}>
                            <Plus />
                            New CV
                        </Link>
                    </Button>
                </>
            }
            title={CV_PANEL_TITLE}
        >
            <LoadedContent noun="CVs" query={cvsQuery}>
                <ResumeDocumentList
                    emptyTitle="No CVs yet"
                    isAddingLanguage={languageAdditionMutation.isPending}
                    isLoading={cvsQuery.isPending}
                    items={cvs.map(({ id, versions }) => ({
                        actionsOf: ({
                            languageAddition,
                            version,
                            versions: rowVersions,
                        }) => [
                            ...(version.isReadable
                                ? [
                                      linkRowAction({
                                          href: routes.resume.cv(version.id),
                                          icon: Pencil,
                                          label: 'Edit',
                                      }),
                                  ]
                                : []),
                            ...(languageAddition === null
                                ? []
                                : [languageAddition]),
                            ...(version.isReadable
                                ? [
                                      duplicateRowAction({
                                          isDisabled:
                                              duplicateMutation.isPending,
                                          onDuplicate: () =>
                                              duplicateMutation.mutate({
                                                  id: version.id,
                                              }),
                                      }),
                                  ]
                                : []),
                            ...deleteDocumentRowActions({
                                noun: CV_NOUN,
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
                        isPending: isPendingFor(versions.map((cv) => cv.id)),
                        versions: versions.map((cv) => ({
                            id: cv.id,
                            isReadable: cv.document !== null,
                            locale: cv.locale,
                            subtitle: cv.document?.headline ?? null,
                            title: cv.title,
                        })),
                    }))}
                    locale={locale}
                    onAddLanguage={(id, locale) =>
                        languageAdditionMutation.mutate({ id, locale })
                    }
                    parameter={ResumePdfParameter.Cv}
                    resumeName={resumeName}
                />
            </LoadedContent>
        </ToolPanel>
    );
}
