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

import { CopyGroupsView } from './CopyGroupsView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.copyGroups');
    return pageMetadata(routes.propCalculator.accounts.copyGroups, t('lead'));
}

export default async function PropAccountsCopyGroupsPage() {
    const title = await readPageName(routes.propCalculator.accounts.copyGroups);
    return (
        <PageTransition>
            <ScopedMessages
                namespaces={['propAccountPages', 'propToolPages', 'propTools']}
            >
                <div className="app-prop-accounts__copy-groups">
                    <Suspense
                        fallback={
                            <PendingPage>
                                <CopyGroupsView title={title} userId="" />
                            </PendingPage>
                        }
                    >
                        <PropAccountsCopyGroupsContent title={title} />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropAccountsCopyGroupsContent({
    title,
}: {
    readonly title: string;
}) {
    const user = await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.copyGroups),
    );
    await Promise.all([
        prefetch(trpc.propAccounts.copyGroup.list.queryOptions()),
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT)),
        prefetch(trpc.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT)),
        prefetch(trpc.propAccounts.rulebook.get.queryOptions()),
        prefetch(trpc.propAccounts.snapshot.latestForAll.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <CopyGroupsView title={title} userId={user.id} />
        </HydrateClient>
    );
}
