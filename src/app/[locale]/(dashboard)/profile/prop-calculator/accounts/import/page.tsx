import { type Metadata } from 'next';
import { Suspense } from 'react';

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

import { ImportView } from './ImportView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.import');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default async function PropAccountsImportPage() {
    const { t } = await serverText('propAccountPages.import');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <div className="app-prop-accounts__import">
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense
                        fallback={
                            <PendingPage>
                                <ImportView />
                            </PendingPage>
                        }
                    >
                        <PropAccountsImportContent />
                    </Suspense>
                </div>
            </ScopedMessages>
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
