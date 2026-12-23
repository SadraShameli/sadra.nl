import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountListFilters';
import { AccountPageMessages } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountPageMessages';
import { AccountsPageHeader } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsPageHeader';
import { RoundsSkeleton } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsSkeleton';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(app)/prop-calculator/accounts/_components/overview/overviewModel';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { RoundsView } from './RoundsView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.rounds');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default async function PropAccountsRoundsPage() {
    const { t } = await serverText('propAccountPages.rounds');
    return (
        <PageTransition>
            <AccountPageMessages page="rounds">
                <main
                    className={cn(
                        'app-prop-accounts__rounds',
                        'container pt-spacing pb-24',
                    )}
                >
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense fallback={<RoundsSkeleton />}>
                        <PropAccountsRoundsContent />
                    </Suspense>
                </main>
            </AccountPageMessages>
        </PageTransition>
    );
}

async function PropAccountsRoundsContent() {
    await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.rounds),
    );
    await Promise.all([
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT)),
        prefetch(trpc.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.round.list.queryOptions()),
        prefetch(trpc.propAccounts.externalFirm.list.queryOptions()),
        prefetch(trpc.propAccounts.rulebook.get.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <RoundsView />
        </HydrateClient>
    );
}
