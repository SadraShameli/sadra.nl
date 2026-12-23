import { type Instant, type Metadata } from 'next';

import { CvEditorPage } from '~/app/[locale]/(app)/resume/_components/cvEditor/CvEditorPage';
import { requireRootUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loadOrNotFound, routeIdOrNotFound } from '~/trpc/loadOrNotFound';
import { caller } from '~/trpc/server';

export const instant: Instant = false;

export default async function EditCvPage({
    params,
}: PageProps<'/[locale]/resume/cv/[id]'>) {
    await requireRootUser();
    const { id } = await params;
    const cv = await loadOrNotFound(() =>
        caller.resume.cvs.get({ id: routeIdOrNotFound(id) }),
    );

    return (
        <CvEditorPage
            cvId={cv.id}
            initial={{
                document: cv.document,
                locale: cv.locale,
                title: cv.title,
            }}
            title={cv.title}
        />
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('resume.editor');
    return {
        robots: { follow: false, index: false },
        title: t('metaTitle'),
    };
}
