import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountManagement } from '~/app/(dashboard)/profile/_components/AccountManagement';
import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { DashboardPage } from '~/components/dashboard';
import { requireAdminUser } from '~/lib/auth/guards';
import { resolveRole } from '~/lib/auth/roles';

export const metadata: Metadata = { title: 'Users' };

export default function UsersPage() {
    return (
        <DashboardPage description="Everyone with an account" title="Users">
            <Suspense fallback={<DashboardPageSkeleton />}>
                <UsersContent />
            </Suspense>
        </DashboardPage>
    );
}

async function UsersContent() {
    const user = await requireAdminUser();
    return (
        <AccountManagement callerRole={resolveRole(user.email, user.role)} />
    );
}
