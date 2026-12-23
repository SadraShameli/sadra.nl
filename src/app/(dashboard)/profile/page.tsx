import { type Metadata } from 'next';
import { Suspense } from 'react';

import { requireSessionUser } from '~/lib/auth/guards';
import { isAdminOrAbove } from '~/lib/auth/roles';
import { loadProfileOverview } from '~/lib/dashboard/loadProfileOverview';

import { OverviewSkeleton } from './_components/overview/OverviewSkeleton';
import { OverviewView } from './_components/overview/OverviewView';

export const metadata: Metadata = {
    description: 'Your trading, lifting and account at a glance.',
    title: 'Profile',
};

export default function ProfileOverviewPage() {
    return (
        <Suspense fallback={<OverviewSkeleton />}>
            <OverviewContent />
        </Suspense>
    );
}

async function OverviewContent() {
    const user = await requireSessionUser();
    const isAdmin = isAdminOrAbove(user.role);
    const overview = await loadProfileOverview({
        isAdmin,
        now: new Date(),
        userId: user.id,
    });
    return (
        <OverviewView isAdmin={isAdmin} name={user.name} overview={overview} />
    );
}
