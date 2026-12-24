import { type Metadata } from 'next';
import { Suspense } from 'react';

import { HistoryView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView';
import { HISTORY_LIMIT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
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
            <div className="app-lifting__history">
                <LiftingPageHeader
                    description={t('pages.history.lead')}
                    title={t('pages.history.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <HistoryView />
                        </PendingPage>
                    }
                >
                    <LiftingHistoryContent />
                </Suspense>
            </div>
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
