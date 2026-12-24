import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountsPageHeader } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsPageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { loadActiveTradingPlan } from '~/lib/trading/loadActiveTradingPlan';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { tradingPlanSourceFrom } from './rulebookFromTradingPlan';
import { RulebookView } from './RulebookView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.rulebook');
    return { description: t('metaDescription'), title: t('metaTitle') };
}

export default async function PropRulebookPage() {
    const { t } = await serverText('propAccountPages.rulebook');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages', 'propTools']}>
                <div className="app-prop-accounts__rulebook">
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense
                        fallback={
                            <PendingPage>
                                <RulebookView tradingPlan={null} />
                            </PendingPage>
                        }
                    >
                        <PropRulebookContent />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropRulebookContent() {
    const user = await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.rulebook),
    );
    await prefetch(trpc.propAccounts.rulebook.get.queryOptions());
    const tradingPlan = tradingPlanSourceFrom(
        await loadActiveTradingPlan(user.id),
    );
    return (
        <HydrateClient>
            <RulebookView tradingPlan={tradingPlan} />
        </HydrateClient>
    );
}
