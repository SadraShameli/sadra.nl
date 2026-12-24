import { type Metadata } from 'next';
import { Suspense } from 'react';

import { BodyView } from '~/app/[locale]/(app)/lifting/_components/BodyView';
import { INITIAL_MEASUREMENT_KIND } from '~/app/[locale]/(app)/lifting/_components/initialQueries';
import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { BodyViewSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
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
            <main
                className={cn(
                    'app-lifting__body',
                    'container pt-spacing pb-24',
                )}
            >
                <LiftingPageHeader
                    description={t('pages.body.lead')}
                    title={t('pages.body.title')}
                />
                <Suspense fallback={<BodyViewSkeleton />}>
                    <LiftingBodyContent />
                </Suspense>
            </main>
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
