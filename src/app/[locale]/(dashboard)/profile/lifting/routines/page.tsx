import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { RoutinesView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/RoutinesView';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.routines.metaDescription'),
        title: t('pages.routines.title'),
    };
}

export default async function LiftingRoutinesPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__routines">
                <LiftingPageHeader
                    description={t('pages.routines.lead')}
                    title={t('pages.routines.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <RoutinesView />
                        </PendingPage>
                    }
                >
                    <LiftingRoutinesContent />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function LiftingRoutinesContent() {
    await requireSessionUser();
    await prefetch(trpc.lifting.routine.list.queryOptions());
    return (
        <HydrateClient>
            <RoutinesView />
        </HydrateClient>
    );
}
