import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { TodayHero } from '~/app/[locale]/(dashboard)/profile/lifting/_components/TodayHero';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata() {
    const { t } = await serverText('lifting');
    return pageMetadata(routes.lifting.index, t('pages.today.metaDescription'));
}

export default async function LiftingTodayPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <DashboardPage
                description={t('pages.today.lead')}
                title={await readPageName(routes.lifting.index)}
            >
                <Suspense
                    fallback={
                        <PendingPage>
                            <TodayHero />
                        </PendingPage>
                    }
                >
                    <LiftingTodayContent />
                </Suspense>
            </DashboardPage>
        </PageTransition>
    );
}

async function LiftingTodayContent() {
    await requireSessionUser();
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.analytics.summaryHero.queryOptions()),
        prefetch(trpc.lifting.workout.getActive.queryOptions()),
        prefetch(trpc.lifting.routine.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <TodayHero />
        </HydrateClient>
    );
}
