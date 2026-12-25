import { Plus } from 'lucide-react';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { Button } from '~/components/ui/button';
import { requireSessionUser } from '~/lib/auth/guards';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { ACCOUNT_LIST_INPUT } from './_components/accountListFilters';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from './_components/overview/overviewModel';
import {
    OverviewView,
    PendingOverview,
} from './_components/overview/OverviewView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propOverview.page');
    return pageMetadata(
        routes.propCalculator.accounts.index,
        t('metaDescription'),
    );
}

export default async function PropAccountsPage() {
    const { t } = await serverText('propOverview.page');
    const title = await readPageName(routes.propCalculator.accounts.index);
    return (
        <PageTransition>
            <div className="app-prop-accounts__overview">
                <AccountsPageHeader
                    action={
                        <Button asChild>
                            <Link href={routes.propCalculator.accounts.new}>
                                <Plus />
                                {t('addAccount')}
                            </Link>
                        </Button>
                    }
                    description={t('description')}
                    title={title}
                />
                <ScopedMessages
                    namespaces={['propOverview', 'propToolPages', 'propTools']}
                >
                    <Suspense fallback={<PendingOverview />}>
                        <PropAccountsContent />
                    </Suspense>
                </ScopedMessages>
            </div>
        </PageTransition>
    );
}

async function PropAccountsContent() {
    const user = await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.index),
    );
    await Promise.all([
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.externalFirm.list.queryOptions()),
        prefetch(trpc.propAccounts.snapshot.latestTwoForAll.queryOptions()),
        prefetch(trpc.propAccounts.copyGroup.list.queryOptions()),
        prefetch(trpc.propAccounts.rulebook.get.queryOptions()),
        prefetch(trpc.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT)),
        prefetch(
            trpc.propAccounts.decision.list.queryOptions(LEDGER_LIST_INPUT),
        ),
        prefetch(
            trpc.propAccounts.violation.list.queryOptions(LEDGER_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.bankroll.list.queryOptions()),
        prefetch(trpc.propAccounts.firmStatement.list.queryOptions()),
        prefetch(trpc.propAccounts.round.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <OverviewView userId={user.id} />
        </HydrateClient>
    );
}
