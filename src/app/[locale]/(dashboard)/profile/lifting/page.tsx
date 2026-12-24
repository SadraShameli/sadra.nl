import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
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
            <div className="app-lifting__today">
                <LiftingPageHeader
                    description={t('pages.today.lead')}
                    title={t('pages.today.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <TodayHero />
                        </PendingPage>
                    }
                >
                    <LiftingTodayContent />
                </Suspense>
            </div>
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
