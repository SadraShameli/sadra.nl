import { desc, eq } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';
import { z } from 'zod';

import { JournalView } from '~/app/[locale]/(app)/trade-checklist/_components/JournalView';
import { TradeChecklistDataSkeleton } from '~/app/[locale]/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { tradeAssessmentRowSchema } from '~/lib/schemas/tradingRows';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { shownPlanConfig, shownPlanName } from '~/lib/trading/planText';
import { cn } from '~/lib/utilities';
import { db, tradeAssessments, tradingPlans } from '~/server/db';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('tradeChecklist');
    return {
        description: t('pages.journal.metaDescription'),
        title: t('pages.journal.metaTitle'),
    };
}

export default async function TradeJournalPage() {
    const navigation = await serverText('navigation');
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-trade-checklist__journal-view',
                    'container pt-spacing pb-24',
                )}
            >
                <PageHeader
                    eyebrow={siteToolTitle(navigation, ToolTicker.Checklist)}
                    lead={t('pages.journal.lead')}
                    title={t('pages.journal.title')}
                />
                <Suspense fallback={<TradeChecklistDataSkeleton />}>
                    <TradeJournalContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function TradeJournalContent() {
    const user = await requireSessionUser(routes.auth.login);
    const userId = user.id;

    const text = await serverText('tradeChecklist');
    const [storedPlans, rawRows] = await Promise.all([
        db
            .select({ id: tradingPlans.id, name: tradingPlans.name })
            .from(tradingPlans)
            .where(eq(tradingPlans.userId, userId)),
        db
            .select()
            .from(tradeAssessments)
            .where(eq(tradeAssessments.userId, userId))
            .orderBy(desc(tradeAssessments.createdAt)),
    ]);

    const plans = storedPlans.map(({ id, name }) => ({
        id,
        name: shownPlanName(text, name),
    }));
    const history = z
        .array(tradeAssessmentRowSchema)
        .parse(rawRows)
        .map((row) => ({
            ...row,
            planSnapshot: shownPlanConfig(text, row.planSnapshot),
        }));

    return <JournalView history={history} plans={plans} />;
}
