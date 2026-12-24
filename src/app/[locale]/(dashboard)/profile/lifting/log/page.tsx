import { type Metadata } from 'next';
import { Suspense } from 'react';

import { LiftingPageHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingPageHeader';
import { LogShell } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell';
import { PENDING_SETTINGS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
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
            <div className="app-lifting__log">
                <LiftingPageHeader
                    description={t('pages.log.lead')}
                    title={t('pages.log.title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <LogShell initialSettings={PENDING_SETTINGS} />
                        </PendingPage>
                    }
                >
                    <LiftingLogContent />
                </Suspense>
            </div>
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
