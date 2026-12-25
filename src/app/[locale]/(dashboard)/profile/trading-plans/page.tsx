import { type Metadata } from 'next';
import { cache, Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import {
    PendingTradingPlans,
    TradingPlanTab,
} from '~/app/[locale]/(dashboard)/profile/_components/TradingPlanTab';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { shownPlan } from '~/lib/trading/planText';

interface PageTexts {
    readonly description: string;
    readonly title: string;
}

type TradingPlansProperties = PageProps<'/[locale]/profile/trading-plans'>;

const loadShownPlans = cache(async () => {
    const user = await requireSessionUser();
    const text = await serverText('tradeChecklist');
    const plans = await loadTradingPlans(user.id);
    return plans.map((plan) => shownPlan(text, plan));
});

export async function generateMetadata({
    searchParams,
}: TradingPlansProperties): Promise<Metadata> {
    const { plan: planId } = await searchParams;
    const page = await pageMetadata(routes.profile.tradingPlans);
    if (planId === undefined) return page;
    const plans = await loadShownPlans();
    const plan = plans.find(({ id }) => id === planId);
    return plan === undefined ? page : { title: plan.name };
}

export default async function TradingPlansPage() {
    const { t } = await serverText('profile.pages.tradingPlans');
    const page: PageTexts = {
        description: t('description'),
        title: await readPageName(routes.profile.tradingPlans),
    };
    return (
        <ScopedMessages namespaces={['tradeChecklist']}>
            <Suspense fallback={<PendingTradingPlans {...page} />}>
                <TradingPlansContent {...page} />
            </Suspense>
        </ScopedMessages>
    );
}

async function TradingPlansContent(page: PageTexts) {
    return <TradingPlanTab {...page} plans={await loadShownPlans()} />;
}
