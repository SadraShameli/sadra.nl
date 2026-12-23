import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { ProgramsManager } from '~/app/(dashboard)/profile/_components/lifting/ProgramsManager';
import { DashboardPage } from '~/components/dashboard';
import { requireSessionUser } from '~/lib/auth/guards';

export const metadata: Metadata = { title: 'Programs' };

export default function ProgramsPage() {
    return (
        <DashboardPage
            description="Your enrollments and the programs you built"
            title="Programs"
        >
            <Suspense fallback={<DashboardPageSkeleton />}>
                <ProgramsContent />
            </Suspense>
        </DashboardPage>
    );
}

async function ProgramsContent() {
    await requireSessionUser();
    return <ProgramsManager />;
}
