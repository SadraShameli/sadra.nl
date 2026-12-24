import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { loadProfileOverview } from '~/lib/dashboard/loadProfileOverview';
import { serverText } from '~/lib/i18n/serverText';

import {
    OverviewView,
    PendingOverview,
} from './_components/overview/OverviewView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.overview');
    return { description: t('description'), title: t('title') };
}

export default function ProfileOverviewPage() {
    return (
        <ScopedMessages namespaces={['tradeChecklist']}>
            <Suspense fallback={<PendingOverview />}>
                <OverviewContent />
            </Suspense>
        </ScopedMessages>
    );
}

async function OverviewContent() {
    const user = await requireSessionUser();
    const [accounts, lifting] = await Promise.all([
        serverText('propAccounts'),
        serverText('lifting'),
    ]);
    const overview = await loadProfileOverview(
        { accounts, lifting },
        { now: new Date(), userId: user.id },
    );
    return <OverviewView overview={overview} />;
}
