import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ExercisesBrowser } from '~/app/[locale]/(app)/lifting/_components/ExercisesBrowser';
import { INITIAL_EXERCISES } from '~/app/[locale]/(app)/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { ExercisesBrowserSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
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
            <main
                className={cn(
                    'app-lifting__exercises',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description={t('pages.exercises.lead')}
                    title={t('pages.exercises.title')}
                />
                <Suspense fallback={<ExercisesBrowserSkeleton />}>
                    <LiftingExercisesContent />
                </Suspense>
            </main>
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
