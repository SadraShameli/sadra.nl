import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { requireRootUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { ResumeDocuments } from './_components/ResumeDocuments';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('resume.page');
    return { title: t('title') };
}

export default async function ResumePage() {
    const { t } = await serverText('resume.page');
    return (
        <DashboardPage description={t('lead')} title={t('title')}>
            <Suspense
                fallback={
                    <PendingPage>
                        <ResumeDocuments />
                    </PendingPage>
                }
            >
                <ResumeContent />
            </Suspense>
        </DashboardPage>
    );
}

async function ResumeContent() {
    await requireRootUser();
    await Promise.all([
        prefetch(trpc.resume.cvs.list.queryOptions()),
        prefetch(trpc.resume.coverLetters.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <ResumeDocuments />
        </HydrateClient>
    );
}
