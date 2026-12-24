import { ArrowUpRight } from 'lucide-react';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ActionPlaceholder } from '~/app/[locale]/(dashboard)/profile/_components/ActionPlaceholder';
import {
    PendingTradingPlans,
    TradingPlanTab,
} from '~/app/[locale]/(dashboard)/profile/_components/TradingPlanTab';
import { DashboardPage } from '~/components/dashboard';
import { BlockableLink } from '~/components/NavigationBlocker';
import { ScopedMessages } from '~/components/ScopedMessages';
import { Button } from '~/components/ui/button';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { shownPlan } from '~/lib/trading/planText';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.tradingPlans');
    return { title: t('title') };
}

export default async function TradingPlansPage() {
    const { t } = await serverText('profile.pages.tradingPlans');
    const plans = await serverText('profile.plans');
    return (
        <DashboardPage
            actions={
                <>
                    <Button asChild variant="outline">
                        <BlockableLink href={routes.tradeChecklist.index}>
                            {plans.t('checklist')}
                            <ArrowUpRight />
                        </BlockableLink>
                    </Button>
                    <ActionPlaceholder label={plans.t('new')} />
                </>
            }
            description={t('description')}
            title={t('title')}
        >
            <ScopedMessages namespaces={['tradeChecklist']}>
                <Suspense fallback={<PendingTradingPlans />}>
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
