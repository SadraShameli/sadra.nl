import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountManagement } from '~/app/[locale]/(dashboard)/profile/_components/AccountManagement';
import { DashboardPageSkeleton } from '~/app/[locale]/(dashboard)/profile/_components/DashboardPageSkeleton';
import { DashboardPage } from '~/components/dashboard';
import { requireAdminUser } from '~/lib/auth/guards';
import { resolveRole } from '~/lib/auth/roles';
import { serverText } from '~/lib/i18n/serverText';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.users');
    return { title: t('title') };
}

export default async function UsersPage() {
    const { t } = await serverText('profile.pages.users');
    return (
        <DashboardPage description={t('description')} title={t('title')}>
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
