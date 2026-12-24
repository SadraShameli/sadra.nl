import { desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import type { LightAssessment } from '~/lib/trading/analytics';

import { AnalyticsDashboard } from '~/app/(app)/trade-checklist/_components/AnalyticsDashboard';
import { TradeChecklistDataSkeleton } from '~/app/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { readAssessmentDetails } from '~/lib/trading/readStoredRecords';
import { hasUnreadableDetails } from '~/lib/trading/storedAssessment';
import { cn } from '~/lib/utilities';
import { db, tradeAssessments, tradingPlans } from '~/server/db';

export const metadata: Metadata = {
    description:
        'Charts derived from your trade journal: win rate by grade, grade calibration, cumulative R, per-window performance, and component-score correlation.',
    title: 'Trade Analytics',
};

export default function TradeAnalyticsPage() {
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-trade-checklist__analytics-dashboard',
                    'container pt-spacing pb-24',
                )}
            >
                <PageHeader
                    eyebrow={siteToolTitle(ToolTicker.Checklist)}
                    lead={
                        <>
                            Quantified hindsight on every graded setup. Filter
                            by plan, cross-check whether your grades actually
                            predict outcomes, and find which components and
                            windows have edge.
                        </>
                    }
                    title="Analytics"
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

    const [plans, rows] = await Promise.all([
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
        planSnapshotWindows: details.planSnapshot.windows,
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
