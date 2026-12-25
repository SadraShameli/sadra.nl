import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { HistoryView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView';
import { HISTORY_LIMIT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/initialQueries';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata() {
    const { t } = await serverText('lifting');
    return pageMetadata(routes.lifting.history, t('pages.history.lead'));
}

export default async function LiftingHistoryPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <DashboardPage
                description={t('pages.history.lead')}
                title={await readPageName(routes.lifting.history)}
            >
                <Suspense
                    fallback={
                        <PendingPage>
                            <HistoryView />
                        </PendingPage>
                    }
                >
                    <LiftingHistoryContent />
                </Suspense>
            </DashboardPage>
        </PageTransition>
    );
}

async function LiftingHistoryContent() {
    await requireSessionUser();
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(
            trpc.lifting.workout.list.queryOptions({
                limit: HISTORY_LIMIT,
                offset: 0,
            }),
        ),
    ]);
    return (
        <HydrateClient>
            <HistoryView />
        </HydrateClient>
    );
}
