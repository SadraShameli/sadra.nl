import { count, desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { loadGradeTallies } from '~/lib/trading/loadGradeTallies';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { shownAssessment, shownPlan } from '~/lib/trading/planText';
import { readStoredAssessment } from '~/lib/trading/readStoredRecords';
import { db, tradeAssessments } from '~/server/db';

import { ChecklistShell, PendingChecklist } from './_components/ChecklistShell';
import { DefaultTradingPlanSetup } from './_components/DefaultTradingPlanSetup';
import { RECENT_ASSESSMENT_LIMIT } from './_components/recentAssessments';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('tradeChecklist');
    return pageMetadata(
        routes.tradeChecklist.index,
        t('pages.checklist.metaDescription'),
    );
}

export default async function TradeChecklistPage() {
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <DashboardPage
                description={t('pages.checklist.lead')}
                title={await readPageName(routes.tradeChecklist.index)}
            >
                <Suspense fallback={<PendingChecklist />}>
                    <TradeChecklistContent />
                </Suspense>
            </DashboardPage>
        </PageTransition>
    );
}

async function TradeChecklistContent() {
    const user = await requireSessionUser(routes.auth.login);
    const userId = user.id;

    const text = await serverText('tradeChecklist');
    const [storedPlans, gradeTallies, historyRows, [counted]] =
        await Promise.all([
            loadTradingPlans(userId),
            loadGradeTallies(userId),
            db
                .select()
                .from(tradeAssessments)
                .where(eq(tradeAssessments.userId, userId))
                .orderBy(desc(tradeAssessments.createdAt))
                .limit(RECENT_ASSESSMENT_LIMIT),
            db
                .select({ total: count().as('total') })
                .from(tradeAssessments)
                .where(eq(tradeAssessments.userId, userId)),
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
            historyTotal={counted?.total ?? history.length}
            plans={plans}
        />
    ) : (
        <DefaultTradingPlanSetup>
            <PendingChecklist />
        </DefaultTradingPlanSetup>
    );
}
