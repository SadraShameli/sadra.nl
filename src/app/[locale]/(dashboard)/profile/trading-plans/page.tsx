import { Suspense } from 'react';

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

export const generateMetadata = () => pageMetadata(routes.profile.tradingPlans);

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
    const user = await requireSessionUser();
    const text = await serverText('tradeChecklist');
    const plans = await loadTradingPlans(user.id);
    return (
        <TradingPlanTab
            {...page}
            plans={plans.map((plan) => shownPlan(text, plan))}
        />
    );
}
