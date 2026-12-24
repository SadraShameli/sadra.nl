import { type Metadata } from 'next';
import { Suspense } from 'react';

import { GoalsView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/GoalsView';
import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.goals.metaDescription'),
        title: t('pages.goals.title'),
    };
}

export default async function LiftingGoalsPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__goals">
                <LiftingPageHeader
                    description={t('pages.goals.lead')}
                    title={t('pages.goals.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <GoalsView />
                        </PendingPage>
                    }
                >
                    <LiftingGoalsContent />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function LiftingGoalsContent() {
    await requireSessionUser();
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.goal.list.queryOptions({})),
    ]);
    return (
        <HydrateClient>
            <GoalsView />
        </HydrateClient>
    );
}
