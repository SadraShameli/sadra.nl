import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/[locale]/(dashboard)/profile/_components/DashboardPageSkeleton';
import { LiftingSettingsForm } from '~/app/[locale]/(dashboard)/profile/_components/LiftingSettingsForm';
import { DashboardPage } from '~/components/dashboard';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { caller } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.liftingSettings');
    return { title: t('title') };
}

export default async function LiftingSettingsPage() {
    const { t } = await serverText('profile.pages.liftingSettings');
    return (
        <DashboardPage description={t('description')} title={t('title')}>
            <Suspense fallback={<DashboardPageSkeleton />}>
                <LiftingSettingsContent />
            </Suspense>
        </DashboardPage>
    );
}

async function LiftingSettingsContent() {
    await requireSessionUser();
    return (
        <LiftingSettingsForm initial={await caller.lifting.settings.get()} />
    );
}
