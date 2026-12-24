import { desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import type { LightAssessment } from '~/lib/trading/analytics';

import { CalendarView } from '~/app/[locale]/(app)/trade-checklist/_components/CalendarView';
import { TradeChecklistDataSkeleton } from '~/app/[locale]/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { shownWindows } from '~/lib/trading/planText';
import { cn } from '~/lib/utilities';
import { db, tradeAssessments } from '~/server/db';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('tradeChecklist');
    return {
        description: t('pages.calendar.metaDescription'),
        title: t('pages.calendar.metaTitle'),
    };
}

export default async function TradeCalendarPage({
    searchParams,
}: PageProps<'/[locale]/trade-checklist/calendar'>) {
    const navigation = await serverText('navigation');
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-trade-checklist__calendar-view',
                    'container pt-spacing pb-24',
                )}
            >
                <PageHeader
                    eyebrow={siteToolTitle(navigation, ToolTicker.Checklist)}
                    lead={t('pages.calendar.lead')}
                    title={t('pages.calendar.title')}
                />
                <Suspense fallback={<TradeChecklistDataSkeleton />}>
                    <TradeCalendarContent searchParams={searchParams} />
                </Suspense>
            </main>
        </PageTransition>
    );
}

function defaultMonth(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function isValidMonth(s: string): boolean {
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
}

async function TradeCalendarContent({
    searchParams,
}: Pick<PageProps<'/[locale]/trade-checklist/calendar'>, 'searchParams'>) {
    const user = await requireSessionUser(routes.auth.login);
    const userId = user.id;

    const { month: requestedMonth } = await searchParams;
    const month =
        typeof requestedMonth === 'string' && isValidMonth(requestedMonth)
            ? requestedMonth
            : defaultMonth();

    const text = await serverText('tradeChecklist');
    const rows = await db
        .select({
            answers: tradeAssessments.answers,
            createdAt: tradeAssessments.createdAt,
            grade: tradeAssessments.grade,
            id: tradeAssessments.id,
            outcome: tradeAssessments.outcome,
            outcomeR: tradeAssessments.outcomeR,
            planId: tradeAssessments.planId,
            planSnapshot: tradeAssessments.planSnapshot,
            score: tradeAssessments.score,
        })
        .from(tradeAssessments)
        .where(eq(tradeAssessments.userId, userId))
        .orderBy(desc(tradeAssessments.createdAt));

    const assessments: LightAssessment[] = rows.map((r) => ({
        createdAt: r.createdAt,
        grade: r.grade,
        id: r.id,
        outcome: r.outcome,
        outcomeR: r.outcomeR,
        planId: r.planId,
        planSnapshotWindows: shownWindows(text, r.planSnapshot.windows),
        score: r.score,
        setupType: r.answers.state.setupType,
        windowId: r.answers.context.windowId,
    }));

    return <CalendarView assessments={assessments} month={month} />;
}
