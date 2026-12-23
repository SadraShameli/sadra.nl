import { subMonths } from 'date-fns';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    AnalyticsDashboard,
    AnalyticsDashboardSkeleton,
} from '~/app/[locale]/(app)/lifting/_components/AnalyticsDashboard';
import { CONSISTENCY_INPUT } from '~/app/[locale]/(app)/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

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
            <main
                className={cn(
                    'app-lifting__analytics',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description={t('pages.analytics.lead')}
                    title={t('pages.analytics.title')}
                />
                <Suspense fallback={<AnalyticsDashboardSkeleton />}>
                    <LiftingAnalyticsContent />
                </Suspense>
            </main>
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
        prefetch(
            trpc.lifting.analytics.consistency.queryOptions(CONSISTENCY_INPUT),
        ),
        prefetch(trpc.lifting.analytics.frequencyHeatmap.queryOptions(range)),
    ]);
    return (
        <HydrateClient>
            <AnalyticsDashboard range={range} />
        </HydrateClient>
    );
}
