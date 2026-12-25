import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AddMeasurement } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AddMeasurement';
import { BodyView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/BodyView';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata() {
    const { t } = await serverText('lifting');
    return pageMetadata(routes.lifting.body, t('pages.body.lead'));
}

export default async function LiftingBodyPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <DashboardPage
                actions={<AddMeasurement />}
                description={t('pages.body.lead')}
                title={await readPageName(routes.lifting.body)}
            >
                <Suspense
                    fallback={
                        <PendingPage>
                            <BodyView />
                        </PendingPage>
                    }
                >
                    <LiftingBodyContent />
                </Suspense>
            </DashboardPage>
        </PageTransition>
    );
}

async function LiftingBodyContent() {
    await requireSessionUser();
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.measurement.list.queryOptions({})),
    ]);
    return (
        <HydrateClient>
            <BodyView />
        </HydrateClient>
    );
}
