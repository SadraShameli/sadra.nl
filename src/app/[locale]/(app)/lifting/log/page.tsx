import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingPageHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingPageHeader';
import { LogShellSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { LogShell } from '~/app/[locale]/(app)/lifting/_components/log/LogShell';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { cn } from '~/lib/utilities';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('pages.log.metaDescription'),
        title: t('pages.log.title'),
    };
}

export default async function LiftingLogPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <main
                className={cn('app-lifting__log', 'container pt-spacing pb-24')}
            >
                <LiftingPageHeader
                    description={t('pages.log.lead')}
                    title={t('pages.log.title')}
                />
                <Suspense fallback={<LogShellSkeleton />}>
                    <LiftingLogContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function LiftingLogContent() {
    await requireSessionUser();
    const [settings] = await Promise.all([
        caller.lifting.settings.get(),
        prefetch(trpc.lifting.workout.getActive.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <LogShell initialSettings={settings} />
        </HydrateClient>
    );
}
