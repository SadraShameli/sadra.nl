import { subMonths } from 'date-fns';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

const PENDING_RANGE = { from: new Date(0), to: new Date(0) };

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.analytics.metaDescription'),
        title: t('pages.analytics.metaTitle'),
    };
}

export default async function LiftingAnalyticsPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__analytics">
                <LiftingPageHeader
                    description={t('pages.analytics.lead')}
                    title={t('pages.analytics.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <AnalyticsDashboard range={PENDING_RANGE} />
                        </PendingPage>
                    }
                >
                    <LiftingAnalyticsContent />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function LiftingAnalyticsContent() {
    await requireSessionUser();
    const to = new Date();
    const range = { from: subMonths(to, 3), to };
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.analytics.volumePerMuscle.queryOptions(range)),
        prefetch(trpc.lifting.analytics.consistency.queryOptions()),
        prefetch(trpc.lifting.analytics.frequencyHeatmap.queryOptions(range)),
    ]);
    return (
        <HydrateClient>
            <AnalyticsDashboard range={range} />
        </HydrateClient>
    );
}
