import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/lifting/_components/LiftingPageHeader';
import { ProgramsLibrarySkeleton } from '~/app/[locale]/(dashboard)/lifting/_components/LiftingSkeletons';
import { ProgramsLibrary } from '~/app/[locale]/(dashboard)/lifting/_components/ProgramsLibrary';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import {
    loadOfficialPrograms,
    type ProgramRow,
} from '~/lib/lifting/OfficialCatalog';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.programs.metaDescription'),
        title: t('pages.programs.title'),
    };
}

export default async function LiftingProgramsPage() {
    const { t } = await serverText('lifting');
    const officialPrograms = await loadOfficialPrograms();
    return (
        <PageTransition>
            <div className="app-lifting__programs">
                <LiftingPageHeader
                    description={t('pages.programs.lead')}
                    title={t('pages.programs.title')}
                />
                <Suspense fallback={<ProgramsLibrarySkeleton />}>
                    <LiftingProgramsContent
                        officialPrograms={officialPrograms}
                    />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function LiftingProgramsContent({
    officialPrograms,
}: {
    readonly officialPrograms: ProgramRow[];
}) {
    await requireSessionUser();
    await prefetch(trpc.lifting.program.listMine.queryOptions());
    return (
        <HydrateClient>
            <ProgramsLibrary officialPrograms={officialPrograms} />
        </HydrateClient>
    );
}
