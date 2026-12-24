import { type Metadata } from 'next';
import { Suspense } from 'react';

import { WorkoutsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/WorkoutsManager';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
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
                <Suspense
                    fallback={
                        <PendingPage>
                            <WorkoutsManager />
                        </PendingPage>
                    }
                >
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
