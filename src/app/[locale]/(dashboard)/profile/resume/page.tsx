import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { requireRootUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { ResumeDocuments } from './_components/ResumeDocuments';

export function generateMetadata(): Promise<Metadata> {
    return pageMetadata(routes.resume.index);
}

export default async function ResumePage() {
    const { t } = await serverText('resume.page');
    return (
        <DashboardPage
            description={t('lead')}
            title={await readPageName(routes.resume.index)}
        >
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
