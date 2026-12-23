import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/[locale]/(dashboard)/profile/_components/DashboardPageSkeleton';
import { ProgramsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/ProgramsManager';
import { DashboardPage } from '~/components/dashboard';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.programs');
    return { title: t('title') };
}

export default async function ProgramsPage() {
    const { t } = await serverText('profile.pages.programs');
    return (
        <DashboardPage description={t('description')} title={t('title')}>
            <ScopedMessages namespaces={['lifting']}>
                <Suspense fallback={<DashboardPageSkeleton />}>
                    <ProgramsContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

async function ProgramsContent() {
    await requireSessionUser();
    return <ProgramsManager />;
}
