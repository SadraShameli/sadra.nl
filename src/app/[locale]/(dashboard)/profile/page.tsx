import { type Metadata } from 'next';
import { Suspense } from 'react';

import { pageMetadata } from '~/app/[locale]/(dashboard)/_components/readPageName';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { loadProfileOverview } from '~/lib/dashboard/loadProfileOverview';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';

import {
    OverviewView,
    PendingOverview,
} from './_components/overview/OverviewView';

export async function generateMetadata(): Promise<Metadata> {
    const [{ t }, metadata] = await Promise.all([
        serverText('profile.pages.overview'),
        pageMetadata(routes.profile.index),
    ]);
    return { ...metadata, description: t('description') };
}

export default function ProfileOverviewPage() {
    return (
        <ScopedMessages namespaces={['lifting', 'tradeChecklist']}>
            <Suspense fallback={<PendingOverview />}>
                <OverviewContent />
            </Suspense>
        </ScopedMessages>
    );
}

async function OverviewContent() {
    const user = await requireSessionUser();
    const [accounts, checklist, lifting] = await Promise.all([
        serverText('propAccounts'),
        serverText('tradeChecklist'),
        serverText('lifting'),
    ]);
    const overview = await loadProfileOverview(
        { accounts, checklist, lifting },
        { now: new Date(), userId: user.id },
    );
    return <OverviewView overview={overview} />;
}
