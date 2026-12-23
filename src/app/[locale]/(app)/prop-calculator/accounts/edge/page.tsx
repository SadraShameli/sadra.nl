import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ScopedMessages } from '~/components/ScopedMessages';
import { AccountsPageHeader } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsPageHeader';
import { AccountsDataSkeleton } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsSkeleton';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { EdgeView } from './EdgeView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.edge');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default async function PropAccountsEdgePage() {
    const { t } = await serverText('propAccountPages.edge');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <main
                    className={cn(
                        'app-prop-accounts__edge',
                        'container pt-spacing pb-24',
                    )}
                >
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense fallback={<AccountsDataSkeleton />}>
                        <PropAccountsEdgeContent />
                    </Suspense>
                </main>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropAccountsEdgeContent() {
    await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.edge),
    );
    await prefetch(
        trpc.propAccounts.edge.summary.queryOptions(ALL_JOURNAL_DAYS),
    );
    return (
        <HydrateClient>
            <EdgeView />
        </HydrateClient>
    );
}
