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

import { ImportView } from './ImportView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.import');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default async function PropAccountsImportPage() {
    const { t } = await serverText('propAccountPages.import');
    return (
        <PageTransition>
            <AccountPageMessages page="import">
                <main
                    className={cn(
                        'app-prop-accounts__import',
                        'container pt-spacing pb-24',
                    )}
                >
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense fallback={<AccountsDataSkeleton />}>
                        <PropAccountsImportContent />
                    </Suspense>
                </main>
            </AccountPageMessages>
        </PageTransition>
    );
}

async function PropAccountsImportContent() {
    await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.import),
    );
    await Promise.all([
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.externalFirm.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <ImportView />
        </HydrateClient>
    );
}
