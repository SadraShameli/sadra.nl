import { Plus } from 'lucide-react';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { PROGRAM_LIST_CLASS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramRow';
import { ProgramsLibrary } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramsLibrary';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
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

const PENDING_ROWS = [1, 2, 3, 4, 5, 6];

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return pageMetadata(
        routes.lifting.programs,
        t('pages.programs.metaDescription'),
    );
}

export default async function LiftingProgramsPage() {
    const { t } = await serverText('lifting');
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
                    <Suspense fallback={<PendingPrograms />}>
                        <LiftingPrograms />
                    </Suspense>
                </DashboardPage>
            </div>
        </PageTransition>
    );
}

async function LiftingPrograms() {
    const [officialPrograms, exerciseNames] = await Promise.all([
        loadOfficialPrograms(),
        loadOfficialExerciseNames(),
    ]);
    return (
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
            <LiftingProgramsContent officialPrograms={officialPrograms} />
        </Suspense>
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

async function PendingPrograms() {
    const { t } = await serverText('lifting');
    return (
        <PendingPage>
            <ToolPanel title={t('programs.browse')}>
                <ul className={PROGRAM_LIST_CLASS}>
                    {PENDING_ROWS.map((row) => (
                        <li
                            className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0"
                            key={row}
                        >
                            <p className="m-0 text-base">
                                <SkeletonText className="w-48" />
                            </p>
                            <p className="m-0 text-sm">
                                <SkeletonText className="w-64" />
                            </p>
                        </li>
                    ))}
                </ul>
            </ToolPanel>
        </PendingPage>
    );
}
