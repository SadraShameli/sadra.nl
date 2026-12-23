import { type Metadata } from 'next';
import { Suspense } from 'react';

import { GoalsView } from '~/app/[locale]/(app)/lifting/_components/GoalsView';
import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { GoalsViewSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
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
            <main
                className={cn(
                    'app-lifting__goals',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description={t('pages.goals.lead')}
                    title={t('pages.goals.title')}
                />
                <Suspense fallback={<GoalsViewSkeleton />}>
                    <LiftingGoalsContent />
                </Suspense>
            </main>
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
