import { type Instant, type Metadata } from 'next';

import { CapsulePage } from '~/components/CapsulePage';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireRootUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { RESUME_NAME } from '~/lib/schemas/resume';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { CoverLetters } from './_components/CoverLetters';
import { CvList } from './_components/CvList';

export const instant: Instant = false;

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('resume.page');
    return { title: t('title') };
}

export default async function ResumePage() {
    await requireRootUser();
    const { t } = await serverText('resume.page');
    await Promise.all([
        prefetch(trpc.resume.cvs.list.queryOptions()),
        prefetch(trpc.resume.coverLetters.list.queryOptions()),
    ]);

    return (
        <HydrateClient>
            <PageTransition>
                <CapsulePage>
                    <PageHeader lead={t('lead')} title={t('title')} />

                    <div className="flex flex-col gap-4">
                        <CvList resumeName={RESUME_NAME} />
                        <CoverLetters resumeName={RESUME_NAME} />
                    </div>
                </CapsulePage>
            </PageTransition>
        </HydrateClient>
    );
}
