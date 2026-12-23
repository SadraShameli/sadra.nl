import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountListFilters';
import { AccountPageMessages } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountPageMessages';
import { AccountsDataSkeleton } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsSkeleton';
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

import { CopyGroupsView } from './CopyGroupsView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.copyGroups');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default function PropAccountsCopyGroupsPage() {
    return (
        <PageTransition>
            <AccountPageMessages
                namespaces={['propTools', 'propToolPages']}
                page="copyGroups"
            >
                <main
                    className={cn(
                        'app-prop-accounts__copy-groups',
                        'container pt-spacing pb-24',
                    )}
                >
                    <Suspense fallback={<AccountsDataSkeleton />}>
                        <PropAccountsCopyGroupsContent />
                    </Suspense>
                </main>
            </AccountPageMessages>
        </PageTransition>
    );
}

async function PropAccountsCopyGroupsContent() {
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
            <CopyGroupsView userId={user.id} />
        </HydrateClient>
    );
}
