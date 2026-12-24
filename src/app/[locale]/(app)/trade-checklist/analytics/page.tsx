import { desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import type { LightAssessment } from '~/lib/trading/analytics';

import { AnalyticsDashboard } from '~/app/[locale]/(app)/trade-checklist/_components/AnalyticsDashboard';
import { TradeChecklistDataSkeleton } from '~/app/[locale]/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { shownPlanName, shownWindows } from '~/lib/trading/planText';
import { readAssessmentDetails } from '~/lib/trading/readStoredRecords';
import { hasUnreadableDetails } from '~/lib/trading/storedAssessment';
import { cn } from '~/lib/utilities';
import { db, tradeAssessments, tradingPlans } from '~/server/db';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('tradeChecklist');
    return {
        description: t('pages.analytics.metaDescription'),
        title: t('pages.analytics.metaTitle'),
    };
}

export default async function TradeAnalyticsPage() {
    const navigation = await serverText('navigation');
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-trade-checklist__analytics-dashboard',
                    'container pt-spacing pb-24',
                )}
            >
                <PageHeader
                    eyebrow={siteToolTitle(navigation, ToolTicker.Checklist)}
                    lead={t('pages.analytics.lead')}
                    title={t('pages.analytics.title')}
                />
                <Suspense fallback={<TradeChecklistDataSkeleton />}>
                    <TradeAnalyticsContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function TradeAnalyticsContent() {
    const user = await requireSessionUser(routes.auth.login);
    const userId = user.id;

    const text = await serverText('tradeChecklist');
    const [storedPlans, rows] = await Promise.all([
        db
            .select({ id: tradingPlans.id, name: tradingPlans.name })
            .from(tradingPlans)
            .where(eq(tradingPlans.userId, userId)),
        db
            .select({
                actualRiskTaken: tradeAssessments.actualRiskTaken,
                answers: tradeAssessments.answers,
                createdAt: tradeAssessments.createdAt,
                executionDeviations: tradeAssessments.executionDeviations,
                followedPlan: tradeAssessments.followedPlan,
                grade: tradeAssessments.grade,
                id: tradeAssessments.id,
                outcome: tradeAssessments.outcome,
                outcomeR: tradeAssessments.outcomeR,
                planId: tradeAssessments.planId,
                planSnapshot: tradeAssessments.planSnapshot,
                result: tradeAssessments.result,
                score: tradeAssessments.score,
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
    const assessments: LightAssessment[] = stored.map(({ details, row }) => ({
        actualRiskTaken: row.actualRiskTaken,
        componentScores: details.result.componentScores,
        createdAt: row.createdAt,
        executionDeviations: details.executionDeviations,
        followedPlan: row.followedPlan,
        grade: row.grade,
        id: row.id,
        outcome: row.outcome,
        outcomeR: row.outcomeR,
        planId: row.planId,
        planSnapshotWindows: shownWindows(text, details.planSnapshot.windows),
        score: row.score,
        setupType: details.answers.state?.setupType ?? null,
        windowId: details.answers.context?.windowId ?? null,
    }));

    return (
        <AnalyticsDashboard
            assessments={assessments}
            plans={plans}
            unreadableCount={
                stored.filter(({ details }) => hasUnreadableDetails(details))
                    .length
            }
        />
    );
}
