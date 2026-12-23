import { type Metadata } from 'next';
import { Suspense } from 'react';

import { AccountPageMessages } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountPageMessages';
import { AccountsPageHeader } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsPageHeader';
import { RulebookSkeleton } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountsSkeleton';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { loadActiveTradingPlan } from '~/lib/trading/loadActiveTradingPlan';
import { cn } from '~/lib/utilities';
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
            <AccountPageMessages namespaces={['propTools']} page="rulebook">
                <main
                    className={cn(
                        'app-prop-accounts__rulebook',
                        'container pt-spacing pb-24',
                    )}
                >
                    <AccountsPageHeader
                        description={t('lead')}
                        title={t('title')}
                    />
                    <Suspense fallback={<RulebookSkeleton />}>
                        <PropRulebookContent />
                    </Suspense>
                </main>
            </AccountPageMessages>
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
