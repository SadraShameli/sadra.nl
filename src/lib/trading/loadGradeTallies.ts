import { and, count, eq, inArray, sql } from 'drizzle-orm';
import 'server-only';

import {
    COUNTED_OUTCOMES,
    type GradeTallies,
    ratioOf,
} from '~/lib/trading/analytics';
import { db, tradeAssessments } from '~/server/db';

const isWin = sql`${tradeAssessments.outcome} = 'win'`;

export async function loadGradeTallies(userId: string): Promise<GradeTallies> {
    const rows = await db
        .select({
            grade: tradeAssessments.grade,
            outcomes: count().as('outcomes'),
            sumR: sql`coalesce(sum(${tradeAssessments.outcomeR}), 0)`
                .mapWith(Number)
                .as('sum_r'),
            wins: sql`count(*) filter (where ${isWin})`
                .mapWith(Number)
                .as('wins'),
            winsWithR:
                sql`count(${tradeAssessments.outcomeR}) filter (where ${isWin})`
                    .mapWith(Number)
                    .as('wins_with_r'),
            withR: count(tradeAssessments.outcomeR).as('with_r'),
        })
        .from(tradeAssessments)
        .where(
            and(
                eq(tradeAssessments.userId, userId),
                inArray(tradeAssessments.outcome, COUNTED_OUTCOMES),
            ),
        )
        .groupBy(tradeAssessments.grade);
    return Object.fromEntries(
        rows.map(({ grade, ...tally }) => [
            grade,
            {
                ...tally,
                avgR: ratioOf(tally.sumR, tally.withR),
                winRate: ratioOf(tally.wins, tally.outcomes),
                winRateWithR: ratioOf(tally.winsWithR, tally.withR),
            },
        ]),
    );
}
