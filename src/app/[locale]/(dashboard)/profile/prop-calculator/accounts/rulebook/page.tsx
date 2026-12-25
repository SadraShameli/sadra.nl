import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import { loadActiveTradingPlan } from '~/lib/trading/loadActiveTradingPlan';
import { shownPlanName } from '~/lib/trading/planText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

import { tradingPlanSourceFrom } from './rulebookFromTradingPlan';
import { RulebookView } from './RulebookView';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('propAccountPages.rulebook');
    return pageMetadata(routes.propCalculator.accounts.rulebook, t('lead'));
}

export default async function PropRulebookPage() {
    const title = await readPageName(routes.propCalculator.accounts.rulebook);
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountPages', 'propTools']}>
                <div className="app-prop-accounts__rulebook">
                    <Suspense
                        fallback={
                            <PendingPage>
                                <RulebookView
                                    title={title}
                                    tradingPlan={null}
                                />
                            </PendingPage>
                        }
                    >
                        <PropRulebookContent title={title} />
                    </Suspense>
                </div>
            </ScopedMessages>
        </PageTransition>
    );
}

async function PropRulebookContent({ title }: { readonly title: string }) {
    const user = await requireSessionUser(
        loginRedirectFor(routes.propCalculator.accounts.rulebook),
    );
    await prefetch(trpc.propAccounts.rulebook.get.queryOptions());
    const [stored, checklistText] = await Promise.all([
        loadActiveTradingPlan(user.id),
        serverText('tradeChecklist'),
    ]);
    const tradingPlan = tradingPlanSourceFrom(
        stored && {
            ...stored,
            name: shownPlanName(checklistText, stored.name),
        },
    );
    return (
        <HydrateClient>
            <RulebookView title={title} tradingPlan={tradingPlan} />
        </HydrateClient>
    );
}
