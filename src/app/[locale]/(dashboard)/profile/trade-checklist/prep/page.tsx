import { and, desc, eq, gte } from 'drizzle-orm';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { DefaultTradingPlanSetup } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/DefaultTradingPlanSetup';
import {
    PendingPrep,
    PrepView,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/PrepView';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';
import { dateKey } from '~/lib/trading/analytics';
import { loadActiveTradingPlan } from '~/lib/trading/loadActiveTradingPlan';
import { readStoredPreparation } from '~/lib/trading/readStoredRecords';
import { dailyPreparations, db } from '~/server/db';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('tradeChecklist');
    return {
        description: t('pages.prep.metaDescription'),
        title: t('pages.prep.metaTitle'),
    };
}

export default async function PreMarketPrepPage() {
    const { t } = await serverText('tradeChecklist');
    return (
        <PageTransition>
            <div className="app-trade-checklist__prep-view">
                <PageHeader
                    lead={t('pages.prep.lead')}
                    title={t('pages.prep.title')}
                />
                <Suspense fallback={<PendingPrep />}>
                    <PreMarketPrepContent />
                </Suspense>
            </div>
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

    if (!activePlan) {
        return (
            <DefaultTradingPlanSetup>
                <PendingPrep />
            </DefaultTradingPlanSetup>
        );
    }

    const history = recent.map((row) => readStoredPreparation(row));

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
