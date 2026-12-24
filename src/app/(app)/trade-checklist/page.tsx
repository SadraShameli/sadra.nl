import { desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { TradeChecklistDataSkeleton } from '~/app/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { loadGradeTallies } from '~/lib/trading/loadGradeTallies';
import { loadTradingPlans } from '~/lib/trading/loadTradingPlans';
import { readStoredAssessment } from '~/lib/trading/readStoredRecords';
import { cn } from '~/lib/utilities';
import { db, tradeAssessments } from '~/server/db';

import { ChecklistShell } from './_components/ChecklistShell';
import { DefaultTradingPlanSetup } from './_components/DefaultTradingPlanSetup';
import { RECENT_ASSESSMENT_LIMIT } from './_components/recentAssessments';

export const metadata: Metadata = {
    description:
        'A pre-trade qualification checklist that scores your setup against your personal trading plan and returns a grade with a take/skip recommendation.',
    title: 'Trade Checklist',
};

export default function TradeChecklistPage() {
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-trade-checklist__hub',
                    'container pt-spacing pb-24',
                )}
            >
                <PageHeader
                    eyebrow={siteToolTitle(ToolTicker.Checklist)}
                    lead={
                        <>
                            Walk through your plan&apos;s entry criteria one
                            section at a time. The grader returns an A+→F
                            rating, take/skip recommendation, and journals the
                            outcome for hindsight analysis.
                        </>
                    }
                    title="Trade Checklist"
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

    const [plans, gradeTallies, historyRows] = await Promise.all([
        loadTradingPlans(userId),
        loadGradeTallies(userId),
        db
            .select()
            .from(tradeAssessments)
            .where(eq(tradeAssessments.userId, userId))
            .orderBy(desc(tradeAssessments.createdAt))
            .limit(RECENT_ASSESSMENT_LIMIT),
    ]);

    const history = historyRows.map((row) => readStoredAssessment(row));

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
