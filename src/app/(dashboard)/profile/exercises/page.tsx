import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { ExercisesManager } from '~/app/(dashboard)/profile/_components/lifting/ExercisesManager';
import { DashboardPage } from '~/components/dashboard';
import { requireSessionUser } from '~/lib/auth/guards';

export const metadata: Metadata = { title: 'Exercises' };

export default function ExercisesPage() {
    return (
        <DashboardPage
            description="Exercises you added yourself"
            title="Exercises"
        >
            <Suspense fallback={<DashboardPageSkeleton />}>
                <ExercisesContent />
            </Suspense>
        </DashboardPage>
    );
}

async function ExercisesContent() {
    await requireSessionUser();
    return <ExercisesManager />;
}
