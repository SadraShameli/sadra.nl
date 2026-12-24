import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { AdvicePanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdvicePanel';
import { PendingAdvice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/PendingAdvice';
import {
    AccountDetailView,
    PendingAccountDetail,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/AccountDetailView';
import { openAccountPage } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountIdParameter';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountDetail.pages.detail');
    return { description: t('description'), title: t('title') };
}

export default function PropAccountDetailPage({
    params,
}: Pick<
    PageProps<'/[locale]/profile/prop-calculator/accounts/[id]'>,
    'params'
>) {
    return (
        <PageTransition>
            <div className="app-prop-accounts__detail">
                <ScopedMessages
                    namespaces={['propOverview', 'propToolPages', 'propTools']}
                >
                    <Suspense
                        fallback={
                            <PendingAccountDetail advice={<PendingAdvice />} />
                        }
                    >
                        <PropAccountDetailContent params={params} />
                    </Suspense>
                </ScopedMessages>
            </div>
        </PageTransition>
    );
}

async function PropAccountDetailContent({
    params,
}: Pick<
    PageProps<'/[locale]/profile/prop-calculator/accounts/[id]'>,
    'params'
>) {
    const { id, userId } = await openAccountPage(
        params,
        routes.propCalculator.accounts.detail,
    );
    await Promise.all([
        prefetch(trpc.propAccounts.account.get.queryOptions({ id })),
        prefetch(
            trpc.propAccounts.dpAdvice.listForAccount.queryOptions({ id }),
        ),
        prefetch(
            trpc.propAccounts.violation.list.queryOptions({ accountId: id }),
        ),
        prefetch(trpc.propAccounts.externalFirm.list.queryOptions()),
        prefetch(
            trpc.propAccounts.snapshot.listForAccount.queryOptions({ id }),
        ),
        prefetch(trpc.propAccounts.payout.list.queryOptions({ accountId: id })),
        prefetch(trpc.propAccounts.fee.list.queryOptions({ accountId: id })),
        prefetch(trpc.propAccounts.event.listForAccount.queryOptions({ id })),
        prefetch(trpc.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT)),
        prefetch(trpc.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.copyGroup.list.queryOptions()),
        prefetch(trpc.propAccounts.snapshot.latestTwoForAll.queryOptions()),
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(
            trpc.propAccounts.decision.list.queryOptions(LEDGER_LIST_INPUT),
        ),
        prefetch(
            trpc.propAccounts.violation.list.queryOptions(LEDGER_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.fee.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.bankroll.list.queryOptions()),
        prefetch(trpc.propAccounts.rulebook.get.queryOptions()),
        prefetch(
            trpc.propAccounts.decision.listForAccount.queryOptions({ id }),
        ),
    ]);
    return (
        <HydrateClient>
            <AccountDetailView
                advice={<AdvicePanel id={id} />}
                id={id}
                userId={userId}
            />
        </HydrateClient>
    );
}
