import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountListFilters';
import { AccountPageMessages } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountPageMessages';
import { AccountsPageHeader } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsPageHeader';
import { AccountsDataSkeleton } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsSkeleton';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { LedgerView } from './LedgerView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.ledger');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default async function PropAccountsLedgerPage() {
    const { t } = await serverText('propAccountPages.ledger');
    return (
        <PageTransition>
            <AccountPageMessages page="ledger">
                <main
                    className={cn(
                        'app-prop-accounts__ledger',
                        'container pt-spacing pb-24',
                    )}
                >
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense fallback={<AccountsDataSkeleton />}>
                        <PropAccountsLedgerContent />
                    </Suspense>
                </main>
            </AccountPageMessages>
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
