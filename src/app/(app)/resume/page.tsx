import { type Instant, type Metadata } from 'next';

import { CapsulePage } from '~/components/CapsulePage';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireRootUser } from '~/lib/auth/guards';
import { RESUME_NAME } from '~/lib/schemas/resume';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { CoverLetters } from './_components/CoverLetters';
import { CvList } from './_components/CvList';

const RESUME_PAGE_TITLE = 'Resume';

export const instant: Instant = false;

export const metadata: Metadata = {
    title: RESUME_PAGE_TITLE,
};

export default async function ResumePage() {
    await requireRootUser();
    await Promise.all([
        prefetch(trpc.resume.cvs.list.queryOptions()),
        prefetch(trpc.resume.coverLetters.list.queryOptions()),
    ]);

    return (
        <HydrateClient>
            <PageTransition>
                <CapsulePage>
                    <PageHeader
                        lead="Formatted as a PDF, view inline or download."
                        title={RESUME_PAGE_TITLE}
                    />

                    <div className="flex flex-col gap-4">
                        <CvList resumeName={RESUME_NAME} />
                        <CoverLetters resumeName={RESUME_NAME} />
                    </div>
                </CapsulePage>
            </PageTransition>
        </HydrateClient>
    );
}
