import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    CvEditorPage,
    PendingCvEditorPage,
} from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/CvEditorPage';
import { emptyCv } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/emptyCv';
import { requireRootUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('resume.cvs');
    return { title: t('new') };
}

export default async function NewCvPage() {
    const { t } = await serverText('resume.cvs');
    return (
        <Suspense
            fallback={
                <PendingCvEditorPage
                    newPage={{ lead: t('newLead'), title: t('new') }}
                />
            }
        >
            <NewCvContent />
        </Suspense>
    );
}

async function NewCvContent() {
    await requireRootUser();
    const {
        format: { locale },
        t,
    } = await serverText('resume.cvs');
    return (
        <CvEditorPage
            cvId={null}
            initial={emptyCv(locale)}
            lead={t('newLead')}
            title={t('new')}
        />
    );
}
