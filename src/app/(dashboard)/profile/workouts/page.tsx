import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { WorkoutsManager } from '~/app/(dashboard)/profile/_components/lifting/WorkoutsManager';
import { DashboardPage } from '~/components/dashboard';
import { requireSessionUser } from '~/lib/auth/guards';

export const metadata: Metadata = { title: 'Workouts' };

export default function WorkoutsPage() {
    return (
        <DashboardPage description="Every workout you logged" title="Workouts">
            <Suspense fallback={<DashboardPageSkeleton />}>
                <WorkoutsContent />
            </Suspense>
        </DashboardPage>
    );
}

async function WorkoutsContent() {
    await requireSessionUser();
    return <WorkoutsManager />;
}
