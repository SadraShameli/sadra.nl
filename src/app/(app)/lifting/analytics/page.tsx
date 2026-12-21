import { subMonths } from 'date-fns';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    AnalyticsDashboard,
    AnalyticsDashboardSkeleton,
} from '~/app/(app)/lifting/_components/AnalyticsDashboard';
import { CONSISTENCY_INPUT } from '~/app/(app)/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/(app)/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export const metadata: Metadata = {
    description: 'Charts, PRs, volume, frequency.',
    title: 'Lifting analytics',
};

export default function LiftingAnalyticsPage() {
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-lifting__analytics',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description="Volume, frequency, and strength curves."
                    title="Analytics"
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
