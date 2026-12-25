import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { ActionPlaceholder } from '~/app/[locale]/(dashboard)/profile/_components/ActionPlaceholder';
import {
    PendingSensorHub,
    SensorHubTab,
} from '~/app/[locale]/(dashboard)/profile/_components/SensorHubTab';
import { DashboardPage } from '~/components/dashboard';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireAdminUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import {
    DEFAULT_SENSOR_HUB_TAB,
    SENSOR_HUB_TAB_PARAMETER,
    SensorHubTabId,
} from '~/lib/site/sensorHubTab';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export function generateMetadata(): Promise<Metadata> {
    return pageMetadata(routes.profile.sensorHub);
}

export default async function SensorHubPage({
    searchParams,
}: PageProps<'/[locale]/profile/sensor-hub'>) {
    const { t } = await serverText('profile.pages.sensorHub');
    const hub = await serverText('sensorHub');
    return (
        <DashboardPage
            actions={
                <Suspense
                    fallback={
                        <PendingTabAction label={hub.t('locations.new')} />
                    }
                >
                    <OpenTabActionPlaceholder searchParams={searchParams} />
                </Suspense>
            }
            description={t('description')}
            title={await readPageName(routes.profile.sensorHub)}
        >
            <ScopedMessages namespaces={['sensorHub']}>
                <Suspense fallback={<PendingSensorHub />}>
                    <SensorHubContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

async function OpenTabActionPlaceholder({
    searchParams,
}: Pick<PageProps<'/[locale]/profile/sensor-hub'>, 'searchParams'>) {
    const query = await searchParams;
    const requested = query[SENSOR_HUB_TAB_PARAMETER];
    return (
        <TabActionPlaceholder
            tab={
                Object.values(SensorHubTabId).find(
                    (tab) => tab === requested,
                ) ?? DEFAULT_SENSOR_HUB_TAB
            }
        />
    );
}

function PendingTabAction({ label }: { readonly label: string }) {
    return <ActionPlaceholder isOfDefaultTab label={label} />;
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

async function TabActionPlaceholder({ tab }: { readonly tab: SensorHubTabId }) {
    const { t } = await serverText('sensorHub');
    const isShown = tab !== SensorHubTabId.Subscriptions;
    return (
        <ActionPlaceholder
            isShown={isShown}
            label={t(`${isShown ? tab : DEFAULT_SENSOR_HUB_TAB}.new`)}
        />
    );
}
