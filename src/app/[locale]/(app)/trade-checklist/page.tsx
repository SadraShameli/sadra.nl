import { desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';
import { z } from 'zod';

import { TradeChecklistDataSkeleton } from '~/app/[locale]/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { tradeAssessmentRowSchema } from '~/lib/schemas/tradingRows';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { shownPlan, shownPlanConfig } from '~/lib/trading/planText';
import { cn } from '~/lib/utilities';
import { db, tradeAssessments } from '~/server/db';

import { ChecklistShell } from './_components/ChecklistShell';
import { DefaultTradingPlanSetup } from './_components/DefaultTradingPlanSetup';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('tradeChecklist');
    return {
        description: t('pages.checklist.metaDescription'),
        title: t('pages.checklist.title'),
    };
}

export default async function TradeChecklistPage() {
    const navigation = await serverText('navigation');
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-trade-checklist__hub',
                    'container pt-spacing pb-24',
                )}
            >
                <PageHeader
                    eyebrow={siteToolTitle(navigation, ToolTicker.Checklist)}
                    lead={t('pages.checklist.lead')}
                    title={t('pages.checklist.title')}
                />
                <Suspense fallback={<TradeChecklistDataSkeleton />}>
                    <TradeChecklistContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function TradeChecklistContent() {
    const user = await requireSessionUser(routes.auth.login);
    const userId = user.id;

    const text = await serverText('tradeChecklist');
    const [storedPlans, historyRows] = await Promise.all([
        loadTradingPlans(userId),
        db
            .select()
            .from(tradeAssessments)
            .where(eq(tradeAssessments.userId, userId))
            .orderBy(desc(tradeAssessments.createdAt))
            .limit(50),
    ]);

    const plans = storedPlans.map((plan) => shownPlan(text, plan));
    const history = z
        .array(tradeAssessmentRowSchema)
        .parse(historyRows)
        .map((row) => ({
            ...row,
            planSnapshot: shownPlanConfig(text, row.planSnapshot),
        }));

    const active = plans.find((p) => p.isActive) ?? plans[0];
    return active ? (
        <ChecklistShell activePlan={active} history={history} plans={plans} />
    ) : (
        <DefaultTradingPlanSetup />
    );
}
