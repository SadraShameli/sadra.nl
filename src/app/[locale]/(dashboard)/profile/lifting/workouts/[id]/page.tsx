import { type Metadata } from 'next';
import { Suspense } from 'react';

import { PENDING_WORKOUT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { WorkoutDetailView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutDetail';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loadOrNotFound, routeIdOrNotFound } from '~/trpc/loadOrNotFound';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata({
    params,
}: PageProps<'/[locale]/profile/lifting/workouts/[id]'>): Promise<Metadata> {
    const { id } = await params;
    const { t } = await serverText('lifting');
    return {
        description: t('pages.workout.metaDescription'),
        title: t('pages.workout.metaTitle', { id: id.slice(0, 8) }),
    };
}

export default function LiftingWorkoutDetailPage({
    params,
}: PageProps<'/[locale]/profile/lifting/workouts/[id]'>) {
    return (
        <PageTransition>
            <div className="app-lifting__workout-detail">
                <Suspense
                    fallback={
                        <PendingPage>
                            <WorkoutDetailView initial={PENDING_WORKOUT} />
                        </PendingPage>
                    }
                >
                    <LiftingWorkoutDetailContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function LiftingWorkoutDetailContent({
    params,
}: Pick<PageProps<'/[locale]/profile/lifting/workouts/[id]'>, 'params'>) {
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
