import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountsPageHeader } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsPageHeader';
import { WeeklyReviewSkeleton } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsSkeleton';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(app)/prop-calculator/accounts/_components/overview/overviewModel';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { WeeklyReviewView } from './WeeklyReviewView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.review');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default async function PropAccountsReviewPage() {
    const { t } = await serverText('propAccountPages.review');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <main
                    className={cn(
                        'app-prop-accounts__review',
                        'container pt-spacing pb-24',
                    )}
                >
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense fallback={<WeeklyReviewSkeleton />}>
                        <PropAccountsReviewContent />
                    </Suspense>
                </main>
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
