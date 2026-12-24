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
import { dateKey } from '~/lib/trading/analytics';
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
    return dateKey(new Date()).slice(0, 7);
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

    const assessments: LightAssessment[] = await db
        .select({
            createdAt: tradeAssessments.createdAt,
            grade: tradeAssessments.grade,
            id: tradeAssessments.id,
            outcome: tradeAssessments.outcome,
            outcomeR: tradeAssessments.outcomeR,
            planId: tradeAssessments.planId,
            score: tradeAssessments.score,
        })
        .from(tradeAssessments)
        .where(eq(tradeAssessments.userId, userId))
        .orderBy(desc(tradeAssessments.createdAt));

    return <CalendarView assessments={assessments} month={month} />;
}
