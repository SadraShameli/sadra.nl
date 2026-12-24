import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { TodayHeroSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { TodayHero } from './_components/TodayHero';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.today.metaDescription'),
        title: t('pages.today.title'),
    };
}

export default async function LiftingTodayPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-lifting__today',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description={t('pages.today.lead')}
                    title={t('pages.today.title')}
                />
                <Suspense fallback={<TodayHeroSkeleton />}>
                    <LiftingTodayContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function LiftingTodayContent() {
    await requireSessionUser();
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.analytics.summaryHero.queryOptions()),
        prefetch(trpc.lifting.workout.getActive.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <TodayHero />
        </HydrateClient>
    );
}
