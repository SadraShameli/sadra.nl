import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ExercisesBrowser } from '~/app/(app)/lifting/_components/ExercisesBrowser';
import { INITIAL_EXERCISES } from '~/app/(app)/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/(app)/lifting/_components/LiftingPageHeader';
import { ExercisesBrowserSkeleton } from '~/app/(app)/lifting/_components/LiftingSkeletons';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export const metadata: Metadata = {
    description: 'Browse exercises and add your own.',
    title: 'Exercises',
};

export default function LiftingExercisesPage() {
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-lifting__exercises',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description="Browse the library or build your own."
                    title="Exercises"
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
