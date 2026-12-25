import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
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
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { NextSlotView } from './NextSlotView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.nextSlot');
    return pageMetadata(routes.propCalculator.accounts.nextSlot, t('lead'));
}

export default async function PropAccountsNextSlotPage() {
    const { t } = await serverText('propAccountPages.nextSlot');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages', 'propTools']}>
                <div className="app-prop-accounts__next-slot">
                    <AccountsPageHeader
                        description={t('lead')}
                        title={await readPageName(
                            routes.propCalculator.accounts.nextSlot,
                        )}
                    />
                    <Suspense
                        fallback={
                            <PendingPage>
                                <NextSlotView userId="" />
                            </PendingPage>
                        }
                    >
                        <PropAccountsNextSlotContent />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropAccountsNextSlotContent() {
    const user = await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.nextSlot),
    );
    await Promise.all([
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT)),
        prefetch(trpc.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.bankroll.list.queryOptions()),
        prefetch(trpc.propAccounts.firmEngagement.list.queryOptions()),
        prefetch(trpc.propAccounts.rulebook.get.queryOptions()),
        prefetch(trpc.propAccounts.edge.summary.queryOptions(ALL_JOURNAL_DAYS)),
    ]);
    return (
        <HydrateClient>
            <NextSlotView userId={user.id} />
        </HydrateClient>
    );
}
