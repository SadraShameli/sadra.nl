import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingDetailSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { WorkoutDetailView } from '~/app/[locale]/(app)/lifting/_components/WorkoutDetail';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
import { loadOrNotFound, routeIdOrNotFound } from '~/trpc/loadOrNotFound';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata({
    params,
}: PageProps<'/[locale]/lifting/workouts/[id]'>): Promise<Metadata> {
    const { id } = await params;
    const { t } = await serverText('lifting');
    return {
        description: t('pages.workout.metaDescription'),
        title: t('pages.workout.metaTitle', { id: id.slice(0, 8) }),
    };
}

export default function LiftingWorkoutDetailPage({
    params,
}: PageProps<'/[locale]/lifting/workouts/[id]'>) {
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-lifting__workout-detail',
                    'container pt-spacing pb-24',
                )}
            >
                <Suspense fallback={<LiftingDetailSkeleton />}>
                    <LiftingWorkoutDetailContent params={params} />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function LiftingWorkoutDetailContent({
    params,
}: Pick<PageProps<'/[locale]/lifting/workouts/[id]'>, 'params'>) {
    await requireSessionUser();
    const { id } = await params;
    const [workout] = await Promise.all([
        loadOrNotFound(() =>
            caller.lifting.workout.get({ id: routeIdOrNotFound(id) }),
        ),
        prefetch(trpc.lifting.settings.get.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <WorkoutDetailView initial={workout} />
        </HydrateClient>
    );
}
