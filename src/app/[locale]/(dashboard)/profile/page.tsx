import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { isAdminOrAbove } from '~/lib/auth/roles';
import { loadProfileOverview } from '~/lib/dashboard/loadProfileOverview';
import { serverText } from '~/lib/i18n/serverText';

import { OverviewSkeleton } from './_components/overview/OverviewSkeleton';
import { OverviewView } from './_components/overview/OverviewView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.overview');
    return { description: t('description'), title: t('title') };
}

export default function ProfileOverviewPage() {
    return (
        <ScopedMessages namespaces={['tradeChecklist']}>
            <Suspense fallback={<OverviewSkeleton />}>
                <OverviewContent />
            </Suspense>
        </ScopedMessages>
    );
}

async function OverviewContent() {
    const user = await requireSessionUser();
    const isAdmin = isAdminOrAbove(user.role);
    const overview = await loadProfileOverview(await serverText('lifting'), {
        isAdmin,
        now: new Date(),
        userId: user.id,
    });
    return (
        <OverviewView isAdmin={isAdmin} name={user.name} overview={overview} />
    );
}
