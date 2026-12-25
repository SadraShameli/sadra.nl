import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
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

import { RoundsView } from './RoundsView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.rounds');
    return pageMetadata(routes.propCalculator.accounts.rounds, t('lead'));
}

export default async function PropAccountsRoundsPage() {
    const title = await readPageName(routes.propCalculator.accounts.rounds);
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <div className="app-prop-accounts__rounds">
                    <Suspense
                        fallback={
                            <PendingPage>
                                <RoundsView title={title} />
                            </PendingPage>
                        }
                    >
                        <PropAccountsRoundsContent title={title} />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropAccountsRoundsContent({
    title,
}: {
    readonly title: string;
}) {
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
            <RoundsView title={title} />
        </HydrateClient>
    );
}
