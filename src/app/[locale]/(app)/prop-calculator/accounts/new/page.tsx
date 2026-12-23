import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountCreator } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountForm';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountListFilters';
import {
    accountPrefillQuery,
    parseAccountPrefill,
} from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountPrefill';
import { AccountsPageHeader } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsPageHeader';
import { AccountFormSkeleton } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsSkeleton';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export const metadata: Metadata = {
    description: 'Add a prop firm account.',
    title: 'Add account',
};

export default function NewPropAccountPage({
    searchParams,
}: Pick<PageProps<'/[locale]/prop-calculator/accounts/new'>, 'searchParams'>) {
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-prop-accounts__new',
                    'container pt-spacing pb-24',
                )}
            >
                <AccountsPageHeader
                    description="Pick the firm and plan, then enter what the firm dashboard shows today."
                    title="Add account"
                />
                <Suspense fallback={<AccountFormSkeleton />}>
                    <NewPropAccountContent searchParams={searchParams} />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function NewPropAccountContent({
    searchParams,
}: Pick<PageProps<'/[locale]/prop-calculator/accounts/new'>, 'searchParams'>) {
    const prefill = parseAccountPrefill(await searchParams);
    await requireSessionUser(
        loginRedirectFor(
            routes.propCalculator.accounts.new,
            accountPrefillQuery(prefill),
        ),
    );
    await Promise.all([
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.copyGroup.list.queryOptions()),
        prefetch(trpc.propAccounts.externalFirm.list.queryOptions()),
        prefetch(trpc.propAccounts.round.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <AccountCreator
                initialFirm={prefill.firmId}
                initialOptIns={prefill.optIns}
                initialPlan={prefill.planSerial}
            />
        </HydrateClient>
    );
}
