import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { LedgerView } from './LedgerView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.ledger');
    return pageMetadata(routes.propCalculator.accounts.ledger, t('lead'));
}

export default async function PropAccountsLedgerPage() {
    const { t } = await serverText('propAccountPages.ledger');
    const title = await readPageName(routes.propCalculator.accounts.ledger);
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <div className="app-prop-accounts__ledger">
                    <AccountsPageHeader description={t('lead')} title={title} />
                    <Suspense
                        fallback={
                            <PendingPage>
                                <LedgerView />
                            </PendingPage>
                        }
                    >
                        <PropAccountsLedgerContent />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropAccountsLedgerContent() {
    await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.ledger),
    );
    await Promise.all([
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.externalFirm.list.queryOptions()),
        prefetch(trpc.propAccounts.payout.list.queryOptions({})),
        prefetch(trpc.propAccounts.fee.list.queryOptions({})),
        prefetch(trpc.propAccounts.bankroll.list.queryOptions()),
        prefetch(trpc.propAccounts.firmStatement.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <LedgerView />
        </HydrateClient>
    );
}
