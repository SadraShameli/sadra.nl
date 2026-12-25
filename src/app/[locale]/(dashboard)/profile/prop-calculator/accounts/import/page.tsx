import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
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
    return pageMetadata(routes.propCalculator.accounts.import, t('lead'));
}

export default async function PropAccountsImportPage() {
    const { t } = await serverText('propAccountPages.import');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages']}>
                <div className="app-prop-accounts__import">
                    <AccountsPageHeader
                        description={t('lead')}
                        title={await readPageName(
                            routes.propCalculator.accounts.import,
                        )}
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
        prefetch(trpc.propAccounts.round.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <ImportView />
        </HydrateClient>
    );
}
