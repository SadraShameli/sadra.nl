import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { EdgeView } from './EdgeView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.edge');
    return pageMetadata(routes.propCalculator.accounts.edge, t('lead'));
}

export default async function PropAccountsEdgePage() {
    const { t } = await serverText('propAccountPages.edge');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <div className="app-prop-accounts__edge">
                    <AccountsPageHeader
                        description={t('lead')}
                        title={await readPageName(
                            routes.propCalculator.accounts.edge,
                        )}
                    />
                    <Suspense
                        fallback={
                            <PendingPage>
                                <EdgeView />
                            </PendingPage>
                        }
                    >
                        <PropAccountsEdgeContent />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropAccountsEdgeContent() {
    await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.edge),
    );
    await Promise.all([
        prefetch(trpc.propAccounts.edge.summary.queryOptions(ALL_JOURNAL_DAYS)),
        prefetch(trpc.propAccounts.rulebook.get.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <EdgeView />
        </HydrateClient>
    );
}
