import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { RoutinesViewSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { RoutinesView } from '~/app/[locale]/(app)/lifting/_components/RoutinesView';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.routines.metaDescription'),
        title: t('pages.routines.title'),
    };
}

export default async function LiftingRoutinesPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-lifting__routines',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description={t('pages.routines.lead')}
                    title={t('pages.routines.title')}
                />
                <Suspense fallback={<RoutinesViewSkeleton />}>
                    <LiftingRoutinesContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function LiftingRoutinesContent() {
    await requireSessionUser();
    await prefetch(trpc.lifting.routine.list.queryOptions());
    return (
        <HydrateClient>
            <RoutinesView />
        </HydrateClient>
    );
}
