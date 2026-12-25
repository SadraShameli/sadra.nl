import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { LogShell } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell';
import { PENDING_SETTINGS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata() {
    const { t } = await serverText('lifting');
    return pageMetadata(routes.lifting.log, t('pages.log.lead'));
}

export default async function LiftingLogPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <DashboardPage
                description={t('pages.log.lead')}
                title={await readPageName(routes.lifting.log)}
            >
                <Suspense
                    fallback={
                        <PendingPage>
                            <LogShell initialSettings={PENDING_SETTINGS} />
                        </PendingPage>
                    }
                >
                    <LiftingLogContent />
                </Suspense>
            </DashboardPage>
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
