import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    CvEditorPage,
    PendingCvEditorPage,
} from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/CvEditorPage';
import { resumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/resumeEditorFormat';
import { requireRootUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loadOrNotFound, routeIdOrNotFound } from '~/trpc/loadOrNotFound';
import { caller } from '~/trpc/server';

type EditCvPageProperties = PageProps<'/[locale]/profile/resume/cv/[id]'>;

export default function EditCvPage({ params }: EditCvPageProperties) {
    return (
        <Suspense fallback={<PendingCvEditorPage />}>
            <EditCvContent params={params} />
        </Suspense>
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('resume.editor');
    return { title: t('metaTitle') };
}

async function EditCvContent({ params }: Pick<EditCvPageProperties, 'params'>) {
    await requireRootUser();
    const { id } = await params;
    const cv = await loadOrNotFound(() =>
        caller.resume.cvs.get({ id: routeIdOrNotFound(id) }),
    );
    const { format, t } = await serverText('resume.editor');
    const language = resumeEditorFormat(format.locale).format.languageName(
        cv.locale,
    );
    return (
        <CvEditorPage
            cvId={cv.id}
            initial={{
                document: cv.document,
                locale: cv.locale,
                title: cv.title,
            }}
            lead={t('version', { language })}
            title={cv.title}
        />
    );
}
