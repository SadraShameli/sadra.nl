import { type Metadata } from 'next';
import { Suspense } from 'react';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { AccountCreator } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountForm';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    accountPrefillQuery,
    parseAccountPrefill,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPrefill';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { NO_PLAN_OPT_INS } from '~/lib/prop-calculator';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountDetail.pages.new');
    return { description: t('description'), title: t('title') };
}

export default async function NewPropAccountPage({
    searchParams,
}: Pick<
    PageProps<'/[locale]/profile/prop-calculator/accounts/new'>,
    'searchParams'
>) {
    const { t } = await serverText('propAccountDetail.pages.new');
    return (
        <PageTransition>
            <div className="app-prop-accounts__new">
                <PageCrumb name={t('title')} />
                <PageHeader
                    backLink={{
                        href: routes.propCalculator.accounts.index,
                        label: t('back'),
                    }}
                    lead={t('lead')}
                    title={t('title')}
                />
                <Suspense
                    fallback={
                        <PendingPage>
                            <AccountCreator
                                initialFirm={null}
                                initialOptIns={NO_PLAN_OPT_INS}
                                initialPlan={null}
                            />
                        </PendingPage>
                    }
                >
                    <NewPropAccountContent searchParams={searchParams} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function NewPropAccountContent({
    searchParams,
}: Pick<
    PageProps<'/[locale]/profile/prop-calculator/accounts/new'>,
    'searchParams'
>) {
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
