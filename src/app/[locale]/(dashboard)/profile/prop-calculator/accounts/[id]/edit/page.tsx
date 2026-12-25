import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountEditPage } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountEditPage';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    accountLabelOf,
    openAccountPage,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/accountIdParameter';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export default function EditPropAccountPage({
    params,
}: Pick<
    PageProps<'/[locale]/profile/prop-calculator/accounts/[id]/edit'>,
    'params'
>) {
    return (
        <PageTransition>
            <div className="app-prop-accounts__edit">
                <Suspense
                    fallback={
                        <PendingPage>
                            <AccountEditPage id="" />
                        </PendingPage>
                    }
                >
                    <EditPropAccountContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

export async function generateMetadata({
    params,
}: PageProps<'/[locale]/profile/prop-calculator/accounts/[id]/edit'>): Promise<Metadata> {
    const label = await accountLabelOf(
        params,
        routes.propCalculator.accounts.edit,
    );
    const { t } = await serverText('propAccountDetail.pages.edit');
    return {
        description: t('description'),
        title: t('titleNamed', { account: label }),
    };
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
            <AccountEditPage id={id} />
        </HydrateClient>
    );
}
