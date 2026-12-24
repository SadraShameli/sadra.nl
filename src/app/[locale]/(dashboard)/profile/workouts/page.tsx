import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/[locale]/(dashboard)/profile/_components/DashboardPageSkeleton';
import { WorkoutsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/WorkoutsManager';
import { DashboardPage } from '~/components/dashboard';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.workouts');
    return { title: t('title') };
}

export default async function WorkoutsPage() {
    const { t } = await serverText('profile.pages.workouts');
    return (
        <DashboardPage description={t('description')} title={t('title')}>
            <ScopedMessages namespaces={['lifting']}>
                <Suspense fallback={<DashboardPageSkeleton />}>
                    <WorkoutsContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

async function WorkoutsContent() {
    await requireSessionUser();
    return <WorkoutsManager />;
}
