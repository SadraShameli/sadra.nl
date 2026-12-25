import { Plus } from 'lucide-react';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { ProgramsLibrary } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramsLibrary';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import { requireSessionUser } from '~/lib/auth/guards';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import {
    loadExerciseNames,
    loadOfficialExerciseNames,
} from '~/lib/lifting/loadExerciseNames';
import {
    loadOfficialPrograms,
    type ProgramRow,
} from '~/lib/lifting/OfficialCatalog';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return pageMetadata(
        routes.lifting.programs,
        t('pages.programs.metaDescription'),
    );
}

export default async function LiftingProgramsPage() {
    const { t } = await serverText('lifting');
    const [officialPrograms, exerciseNames] = await Promise.all([
        loadOfficialPrograms(),
        loadOfficialExerciseNames(),
    ]);
    return (
        <PageTransition>
            <div className="app-lifting__programs">
                <DashboardPage
                    actions={
                        <Button asChild>
                            <Link href={routes.lifting.programNew}>
                                <Plus />
                                {t('programs.add')}
                            </Link>
                        </Button>
                    }
                    description={t('pages.programs.lead')}
                    title={await readPageName(routes.lifting.programs)}
                >
                    <Suspense
                        fallback={
                            <PendingPage>
                                <ProgramsLibrary
                                    exerciseNames={exerciseNames}
                                    officialPrograms={officialPrograms}
                                />
                            </PendingPage>
                        }
                    >
                        <LiftingProgramsContent
                            officialPrograms={officialPrograms}
                        />
                    </Suspense>
                </DashboardPage>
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
    const [exerciseNames] = await Promise.all([
        loadExerciseNames(),
        prefetch(trpc.lifting.program.listMine.queryOptions()),
        prefetch(trpc.lifting.settings.get.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <ProgramsLibrary
                exerciseNames={exerciseNames}
                officialPrograms={officialPrograms}
            />
        </HydrateClient>
    );
}
