import { desc, eq } from 'drizzle-orm';
import { Suspense } from 'react';

import {
    pageMetadata,
    readPageName,
} from '~/app/[locale]/(dashboard)/_components/readPageName';
import {
    AnalyticsDashboard,
    PendingAnalytics,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AnalyticsDashboard';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { ContentOwnerMark } from '~/lib/auth/ContentOwnerMark';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';
import type { AnalyzedAssessment } from '~/lib/trading/analytics';
import { shownPlanName, shownWindows } from '~/lib/trading/planText';
import { readAssessmentDetails } from '~/lib/trading/readStoredRecords';
import { hasUnreadableDetails } from '~/lib/trading/storedAssessment';
import {
    type AssessmentResult,
    WEIGHT_CATEGORY_VALUES,
} from '~/lib/trading/types';
import { db, tradeAssessments, tradingPlans } from '~/server/db';

export const generateMetadata = () =>
    pageMetadata(routes.tradeChecklist.analytics);

export default async function TradeAnalyticsPage() {
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <div className="app-trade-checklist__analytics-dashboard">
                <DashboardPage
                    areActionsBesideTitle
                    description={t('pages.analytics.lead')}
                    title={await readPageName(routes.tradeChecklist.analytics)}
                >
                    <Suspense fallback={<PendingAnalytics />}>
                        <TradeAnalyticsContent />
                    </Suspense>
                </DashboardPage>
            </div>
        </PageTransition>
    );
}

async function TradeAnalyticsContent() {
    const user = await requireSessionUser(
        loginRedirectFor(routes.tradeChecklist.analytics),
    );
    const userId = user.id;

    const text = await serverText('tradeChecklist');
    const [storedPlans, rows] = await Promise.all([
        db
            .select({ id: tradingPlans.id, name: tradingPlans.name })
            .from(tradingPlans)
            .where(eq(tradingPlans.userId, userId)),
        db
            .select({
                answers: tradeAssessments.answers,
                createdAt: tradeAssessments.createdAt,
                executionDeviations: tradeAssessments.executionDeviations,
                followedPlan: tradeAssessments.followedPlan,
                grade: tradeAssessments.grade,
                outcome: tradeAssessments.outcome,
                outcomeR: tradeAssessments.outcomeR,
                planId: tradeAssessments.planId,
                planSnapshot: tradeAssessments.planSnapshot,
                result: tradeAssessments.result,
            })
            .from(tradeAssessments)
            .where(eq(tradeAssessments.userId, userId))
            .orderBy(desc(tradeAssessments.createdAt)),
    ]);

    const plans = storedPlans.map(({ id, name }) => ({
        id,
        name: shownPlanName(text, name),
    }));
    const stored = rows.map((row) => ({
        details: readAssessmentDetails(row),
        row,
    }));
    const assessments = stored.map(({ details, row }): AnalyzedAssessment => {
        const windowId = details.answers.context?.windowId ?? null;
        const storedWindow = details.planSnapshot.windows.find(
            ({ id }) => id === windowId,
        );
        const window = storedWindow && shownWindows(text, [storedWindow])[0];
        return {
            componentScores: pointsOf(details.result.componentScores),
            createdAt: row.createdAt,
            executionDeviations: details.executionDeviations,
            followedPlan: row.followedPlan,
            grade: row.grade,
            outcome: row.outcome,
            outcomeR: row.outcomeR,
            planId: row.planId,
            window: window && { label: window.label, start: window.start },
            windowId,
        };
    });

    return (
        <>
            <ContentOwnerMark userId={userId} />
            <AnalyticsDashboard
                assessments={assessments}
                plans={plans}
                unreadableCount={
                    stored.filter(({ details }) =>
                        hasUnreadableDetails(details),
                    ).length
                }
            />
        </>
    );
}

function pointsOf(
    scores: Partial<AssessmentResult['componentScores']>,
): NonNullable<AnalyzedAssessment['componentScores']> {
    return Object.fromEntries(
        WEIGHT_CATEGORY_VALUES.flatMap((category) => {
            const score = scores[category];
            return score === undefined || score.max <= 0
                ? []
                : [[category, { earned: score.earned, max: score.max }]];
        }),
    );
}
