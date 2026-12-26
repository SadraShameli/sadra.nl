import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AddRoutineButton } from '~/app/[locale]/(dashboard)/profile/lifting/_components/RoutineDialog';
import { RoutinesView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/RoutinesView';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import {
    loadExerciseNames,
    loadOfficialExerciseNames,
} from '~/lib/lifting/loadExerciseNames';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return pageMetadata(
        routes.lifting.routines,
        t('pages.routines.metaDescription'),
    );
}

export default async function LiftingRoutinesPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__routines">
                <DashboardPage
                    actions={<AddRoutineButton />}
                    description={t('pages.routines.lead')}
                    title={await readPageName(routes.lifting.routines)}
                >
                    <Suspense>
                        <LiftingRoutines />
                    </Suspense>
                </DashboardPage>
            </div>
        </PageTransition>
    );
}

async function LiftingRoutines() {
    const officialNames = await loadOfficialExerciseNames();
    return (
        <Suspense
            fallback={
                <PendingPage>
                    <RoutinesView exerciseNames={officialNames} />
                </PendingPage>
            }
        >
            <LiftingRoutinesContent />
        </Suspense>
    );
}

async function LiftingRoutinesContent() {
    await requireSessionUser();
    const [exerciseNames] = await Promise.all([
        loadExerciseNames(),
        prefetch(trpc.lifting.routine.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <RoutinesView exerciseNames={exerciseNames} />
        </HydrateClient>
    );
}
