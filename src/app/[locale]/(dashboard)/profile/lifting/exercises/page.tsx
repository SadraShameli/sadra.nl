import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ExercisesBrowser } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExercisesBrowser';
import { INITIAL_EXERCISES } from '~/app/[locale]/(dashboard)/profile/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.exercises.metaDescription'),
        title: t('pages.exercises.title'),
    };
}

export default async function LiftingExercisesPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__exercises">
                <LiftingPageHeader
                    description={t('pages.exercises.lead')}
                    title={t('pages.exercises.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <ExercisesBrowser />
                        </PendingPage>
                    }
                >
                    <LiftingExercisesContent />
                </Suspense>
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
