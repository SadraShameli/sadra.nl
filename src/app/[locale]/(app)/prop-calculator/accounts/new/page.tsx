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
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountDetail.pages.new');
    return { description: t('description'), title: t('title') };
}

export default async function NewPropAccountPage({
    searchParams,
}: Pick<PageProps<'/[locale]/prop-calculator/accounts/new'>, 'searchParams'>) {
    const { t } = await serverText('propAccountDetail.pages.new');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-prop-accounts__new',
                    'container pt-spacing pb-24',
                )}
            >
                <AccountsPageHeader
                    description={t('lead')}
                    title={t('title')}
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
