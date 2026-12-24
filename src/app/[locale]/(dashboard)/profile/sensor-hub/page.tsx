import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ActionPlaceholder } from '~/app/[locale]/(dashboard)/profile/_components/ActionPlaceholder';
import {
    PendingSensorHub,
    SensorHubTab,
} from '~/app/[locale]/(dashboard)/profile/_components/SensorHubTab';
import { DashboardPage } from '~/components/dashboard';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireAdminUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.sensorHub');
    return { title: t('title') };
}

export default async function SensorHubPage() {
    const { t } = await serverText('profile.pages.sensorHub');
    const locations = await serverText('sensorHub.locations');
    return (
        <DashboardPage
            actions={<ActionPlaceholder label={locations.t('new')} />}
            description={t('description')}
            title={t('title')}
        >
            <ScopedMessages namespaces={['sensorHub']}>
                <Suspense fallback={<PendingSensorHub />}>
                    <SensorHubContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

async function SensorHubContent() {
    await requireAdminUser();
    await Promise.all([
        prefetch(trpc.device.listAdmin.queryOptions()),
        prefetch(trpc.location.listAdmin.queryOptions()),
        prefetch(trpc.sensor.listAdmin.queryOptions()),
        prefetch(trpc.sensorUnit.list.queryOptions()),
        prefetch(trpc.user.notification.getMyPrefs.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <SensorHubTab />
        </HydrateClient>
    );
}
