import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountEditor } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountForm';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import { openAccountPage } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountIdParameter';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export default async function EditPropAccountPage({
    params,
}: Pick<
    PageProps<'/[locale]/profile/prop-calculator/accounts/[id]/edit'>,
    'params'
>) {
    const { t } = await serverText('propAccountDetail.pages.edit');
    return (
        <PageTransition>
            <div className="app-prop-accounts__edit">
                <AccountsPageHeader
                    description={t('lead')}
                    title={t('title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <AccountEditor id="" />
                        </PendingPage>
                    }
                >
                    <EditPropAccountContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountDetail.pages.edit');
    return { description: t('description'), title: t('title') };
}

async function EditPropAccountContent({
    params,
}: Pick<
    PageProps<'/[locale]/profile/prop-calculator/accounts/[id]/edit'>,
    'params'
>) {
    const { id } = await openAccountPage(
        params,
        routes.propCalculator.accounts.edit,
    );
    await Promise.all([
        prefetch(trpc.propAccounts.account.get.queryOptions({ id })),
        prefetch(
            trpc.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
        ),
        prefetch(trpc.propAccounts.copyGroup.list.queryOptions()),
        prefetch(trpc.propAccounts.externalFirm.list.queryOptions()),
        prefetch(trpc.propAccounts.round.list.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <AccountEditor id={id} />
        </HydrateClient>
    );
}
