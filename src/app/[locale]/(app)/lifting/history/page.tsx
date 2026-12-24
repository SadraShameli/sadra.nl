import { type Metadata } from 'next';
import { Suspense } from 'react';

import { HistoryView } from '~/app/[locale]/(app)/lifting/_components/HistoryView';
import { HISTORY_LIMIT } from '~/app/[locale]/(app)/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { HistoryViewSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.history.metaDescription'),
        title: t('pages.history.metaTitle'),
    };
}

export default async function LiftingHistoryPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-lifting__history',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description={t('pages.history.lead')}
                    title={t('pages.history.title')}
                />
                <Suspense fallback={<HistoryViewSkeleton />}>
                    <LiftingHistoryContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function LiftingHistoryContent() {
    await requireSessionUser();

    await prefetch(
        trpc.lifting.workout.list.queryOptions({
            limit: HISTORY_LIMIT,
            offset: 0,
        }),
    );

    return (
        <HydrateClient>
            <HistoryView />
        </HydrateClient>
    );
}
