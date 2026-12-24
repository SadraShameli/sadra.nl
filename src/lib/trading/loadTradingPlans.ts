import { desc, eq } from 'drizzle-orm';
import 'server-only';

import { type TradingPlanRow } from '~/lib/schemas/tradingRows';
import { readStoredPlan } from '~/lib/trading/readStoredRecords';
import { db, tradingPlans } from '~/server/db';

export async function loadTradingPlans(
    userId: string,
): Promise<TradingPlanRow[]> {
    const rows = await db
        .select()
        .from(tradingPlans)
        .where(eq(tradingPlans.userId, userId))
        .orderBy(tradingPlans.sortOrder, desc(tradingPlans.updatedAt));
    return rows.map((row) => readStoredPlan(row));
}
