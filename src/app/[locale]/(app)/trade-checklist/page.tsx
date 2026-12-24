import { desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { TradeChecklistDataSkeleton } from '~/app/[locale]/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { loadGradeTallies } from '~/lib/trading/loadGradeTallies';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { shownAssessment, shownPlan } from '~/lib/trading/planText';
import { readStoredAssessment } from '~/lib/trading/readStoredRecords';
import { cn } from '~/lib/utilities';
import { db, tradeAssessments } from '~/server/db';

import { ChecklistShell } from './_components/ChecklistShell';
import { DefaultTradingPlanSetup } from './_components/DefaultTradingPlanSetup';
import { RECENT_ASSESSMENT_LIMIT } from './_components/recentAssessments';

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
    const [storedPlans, gradeTallies, historyRows] = await Promise.all([
        loadTradingPlans(userId),
        loadGradeTallies(userId),
        db
            .select()
            .from(tradeAssessments)
            .where(eq(tradeAssessments.userId, userId))
            .orderBy(desc(tradeAssessments.createdAt))
            .limit(RECENT_ASSESSMENT_LIMIT),
    ]);

    const plans = storedPlans.map((plan) => shownPlan(text, plan));
    const history = historyRows.map((row) =>
        shownAssessment(text, readStoredAssessment(row)),
    );

    const active = plans.find((p) => p.isActive) ?? plans[0];
    return active ? (
        <ChecklistShell
            activePlan={active}
            gradeTallies={gradeTallies}
            history={history}
            plans={plans}
        />
    ) : (
        <DefaultTradingPlanSetup />
    );
}
