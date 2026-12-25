import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import {
    DEFAULT_ANALYTICS_PERIOD,
    periodRange,
    yearRange,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/analyticsPeriods';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

const PENDING_NOW = new Date(0);

export async function generateMetadata() {
    const { t } = await serverText('lifting');
    return pageMetadata(routes.lifting.analytics, t('pages.analytics.lead'));
}

export default async function LiftingAnalyticsPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <DashboardPage
                description={t('pages.analytics.lead')}
                title={await readPageName(routes.lifting.analytics)}
            >
                <Suspense
                    fallback={
                        <PendingPage>
                            <AnalyticsDashboard now={PENDING_NOW} />
                        </PendingPage>
                    }
                >
                    <LiftingAnalyticsContent />
                </Suspense>
            </DashboardPage>
        </PageTransition>
    );
}

async function LiftingAnalyticsContent() {
    await requireSessionUser();
    const now = new Date();
    const period = periodRange(DEFAULT_ANALYTICS_PERIOD, now);
    const year = yearRange(now);
    const { analytics } = trpc.lifting;
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(analytics.volumePerMuscle.queryOptions(period)),
        prefetch(analytics.frequencyHeatmap.queryOptions(year)),
        prefetch(analytics.consistency.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <AnalyticsDashboard now={now} />
        </HydrateClient>
    );
}
