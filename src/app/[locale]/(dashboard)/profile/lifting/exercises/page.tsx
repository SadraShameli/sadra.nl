import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AddExerciseButton } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseDialog';
import { ExercisesBrowser } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExercisesBrowser';
import { INITIAL_EXERCISES } from '~/app/[locale]/(dashboard)/profile/lifting/_components/initialQueries';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return pageMetadata(
        routes.lifting.exercises,
        t('pages.exercises.metaDescription'),
    );
}

export default async function LiftingExercisesPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__exercises">
                <DashboardPage
                    actions={<AddExerciseButton />}
                    description={t('pages.exercises.lead')}
                    title={await readPageName(routes.lifting.exercises)}
                >
                    <Suspense
                        fallback={
                            <PendingPage>
                                <ExercisesBrowser />
                            </PendingPage>
                        }
                    >
                        <LiftingExercisesContent />
                    </Suspense>
                </DashboardPage>
            </div>
        </PageTransition>
    );
}

async function LiftingExercisesContent() {
    await requireSessionUser();
    await prefetch(trpc.lifting.exercise.list.queryOptions(INITIAL_EXERCISES));
    return (
        <HydrateClient>
            <ExercisesBrowser />
        </HydrateClient>
    );
}
