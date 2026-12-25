import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { WeeklyReviewView } from './WeeklyReviewView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.review');
    return pageMetadata(routes.propCalculator.accounts.review, t('lead'));
}

export default async function PropAccountsReviewPage() {
    const { t } = await serverText('propAccountPages.review');
    const title = await readPageName(routes.propCalculator.accounts.review);
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <div className="app-prop-accounts__review">
                    <AccountsPageHeader description={t('lead')} title={title} />
                    <Suspense
                        fallback={
                            <PendingPage>
                                <WeeklyReviewView />
                            </PendingPage>
                        }
                    >
                        <PropAccountsReviewContent />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropAccountsReviewContent() {
    await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.review),
    );
    await Promise.all([
        prefetch(trpc.propAccounts.account.list.queryOptions({})),
        prefetch(trpc.propAccounts.snapshot.latestForAll.queryOptions()),
        prefetch(trpc.propAccounts.decision.latestForAll.queryOptions()),
        prefetch(trpc.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT)),
        prefetch(trpc.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.rulebook.get.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <WeeklyReviewView />
        </HydrateClient>
    );
}
