import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AddGoal } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AddGoal';
import { GoalsView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/GoalsView';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata() {
    const { t } = await serverText('lifting');
    return pageMetadata(routes.lifting.goals, t('pages.goals.lead'));
}

export default async function LiftingGoalsPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <DashboardPage
                actions={<AddGoal />}
                description={t('pages.goals.lead')}
                title={await readPageName(routes.lifting.goals)}
            >
                <Suspense
                    fallback={
                        <PendingPage>
                            <GoalsView />
                        </PendingPage>
                    }
                >
                    <LiftingGoalsContent />
                </Suspense>
            </DashboardPage>
        </PageTransition>
    );
}

async function LiftingGoalsContent() {
    await requireSessionUser();
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.goal.list.queryOptions({})),
        prefetch(trpc.lifting.goal.progress.queryOptions()),
        prefetch(trpc.lifting.analytics.consistency.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <GoalsView />
        </HydrateClient>
    );
}
