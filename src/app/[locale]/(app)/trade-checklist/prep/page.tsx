import { and, desc, eq, gte } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';
import { z } from 'zod';

import { DefaultTradingPlanSetup } from '~/app/[locale]/(app)/trade-checklist/_components/DefaultTradingPlanSetup';
import { PrepView } from '~/app/[locale]/(app)/trade-checklist/_components/PrepView';
import { TradeChecklistDataSkeleton } from '~/app/[locale]/(app)/trade-checklist/_components/TradeChecklistDataSkeleton';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { dailyPreparationRowSchema } from '~/lib/schemas/tradingRows';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { dateKey } from '~/lib/trading/analytics';
import { loadActiveTradingPlan } from '~/lib/trading/loadActiveTradingPlan';
import { cn } from '~/lib/utilities';
import { dailyPreparations, db } from '~/server/db';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('tradeChecklist');
    return {
        description: t('pages.prep.metaDescription'),
        title: t('pages.prep.metaTitle'),
    };
}

export default async function PreMarketPrepPage() {
    const navigation = await serverText('navigation');
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <main
                className={cn(
                    'app-trade-checklist__prep-view',
                    'container pt-spacing pb-24',
                )}
            >
                <PageHeader
                    eyebrow={siteToolTitle(navigation, ToolTicker.Checklist)}
                    lead={t('pages.prep.lead')}
                    title={t('pages.prep.title')}
                />
                <Suspense fallback={<TradeChecklistDataSkeleton />}>
                    <PreMarketPrepContent />
                </Suspense>
            </main>
        </PageTransition>
    );
}

async function PreMarketPrepContent() {
    const user = await requireSessionUser(routes.auth.login);
    const userId = user.id;

    const today = dateKey(new Date());
    const since = thirtyDaysAgo();

    const recentPrepCondition = and(
        eq(dailyPreparations.userId, userId),
        gte(dailyPreparations.date, since),
    );

    const [activePlan, recent] = await Promise.all([
        loadActiveTradingPlan(userId),
        db
            .select()
            .from(dailyPreparations)
            .where(recentPrepCondition)
            .orderBy(desc(dailyPreparations.date)),
    ]);

    if (!activePlan) return <DefaultTradingPlanSetup />;

    const history = z.array(dailyPreparationRowSchema).parse(recent);

    return (
        <PrepView
            activePlanId={activePlan.id}
            history={history}
            today={today}
        />
    );
}

function thirtyDaysAgo(): string {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return dateKey(d);
}
