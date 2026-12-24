import { type Metadata } from 'next';
import { Suspense } from 'react';

import { BodyView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/BodyView';
import { INITIAL_MEASUREMENT_KIND } from '~/app/[locale]/(dashboard)/profile/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.body.lead'),
        title: t('pages.body.title'),
    };
}

export default async function LiftingBodyPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__body">
                <LiftingPageHeader
                    description={t('pages.body.lead')}
                    title={t('pages.body.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <BodyView />
                        </PendingPage>
                    }
                >
                    <LiftingBodyContent />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function LiftingBodyContent() {
    await requireSessionUser();
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.measurement.list.queryOptions({})),
        prefetch(
            trpc.lifting.measurement.list.queryOptions({
                kind: INITIAL_MEASUREMENT_KIND,
            }),
        ),
    ]);
    return (
        <HydrateClient>
            <BodyView />
        </HydrateClient>
    );
}
