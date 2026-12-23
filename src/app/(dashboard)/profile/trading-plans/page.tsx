import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardPageSkeleton } from '~/app/(dashboard)/profile/_components/DashboardPageSkeleton';
import { TradingPlanTab } from '~/app/(dashboard)/profile/_components/TradingPlanTab';
import { DashboardPage } from '~/components/dashboard';
import { requireSessionUser } from '~/lib/auth/guards';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';

export const metadata: Metadata = { title: 'Trading plans' };

export default function TradingPlansPage() {
    return (
        <DashboardPage
            description="The checklist scores every trade against the active plan"
            title="Trading plans"
        >
            <Suspense fallback={<DashboardPageSkeleton />}>
                <TradingPlansContent />
            </Suspense>
        </DashboardPage>
    );
}

async function TradingPlansContent() {
    const user = await requireSessionUser();
    return <TradingPlanTab plans={await loadTradingPlans(user.id)} />;
}
