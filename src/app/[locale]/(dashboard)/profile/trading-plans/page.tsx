import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/[locale]/(dashboard)/profile/_components/DashboardPageSkeleton';
import { TradingPlanTab } from '~/app/[locale]/(dashboard)/profile/_components/TradingPlanTab';
import { DashboardPage } from '~/components/dashboard';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { shownPlan } from '~/lib/trading/planText';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.tradingPlans');
    return { title: t('title') };
}

export default async function TradingPlansPage() {
    const { t } = await serverText('profile.pages.tradingPlans');
    return (
        <DashboardPage description={t('description')} title={t('title')}>
            <ScopedMessages namespaces={['tradeChecklist']}>
                <Suspense fallback={<DashboardPageSkeleton />}>
                    <TradingPlansContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

async function TradingPlansContent() {
    const user = await requireSessionUser();
    const text = await serverText('tradeChecklist');
    const plans = await loadTradingPlans(user.id);
    return (
        <TradingPlanTab plans={plans.map((plan) => shownPlan(text, plan))} />
    );
}
