import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { LiftingSettingsForm } from '~/app/(dashboard)/profile/_components/LiftingSettingsForm';
import { DashboardPage } from '~/components/dashboard';
import { requireSessionUser } from '~/lib/auth/guards';
import { caller } from '~/trpc/server';

export const metadata: Metadata = { title: 'Lifting settings' };

export default function LiftingSettingsPage() {
    return (
        <DashboardPage
            description="Defaults used across the lifting tools"
            title="Lifting settings"
        >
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
