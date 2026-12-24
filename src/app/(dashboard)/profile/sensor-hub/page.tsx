import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { SensorHubTab } from '~/app/(dashboard)/profile/_components/SensorHubTab';
import { DashboardPage } from '~/components/dashboard';
import { requireAdminUser } from '~/lib/auth/guards';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export const metadata: Metadata = { title: 'Sensor Hub' };

export default function SensorHubPage() {
    return (
        <DashboardPage
            description="Devices, readings and recordings"
            title="Sensor Hub"
        >
            <Suspense fallback={<DashboardPageSkeleton />}>
                <SensorHubContent />
            </Suspense>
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
