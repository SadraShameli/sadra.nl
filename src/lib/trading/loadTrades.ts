import { desc, eq, sql } from 'drizzle-orm';
import 'server-only';

import {
    JournalDetail,
    type JournalEntry,
    type TradeSummary,
} from '~/lib/trading/JournalEntry';
import { type PlanText, shownWindows } from '~/lib/trading/planText';
import {
    readExecutionDeviations,
    readJournalAnswers,
    readPlanWindows,
} from '~/lib/trading/readStoredRecords';
import { MENTAL_FLAGS, type TimeWindow } from '~/lib/trading/types';
import { type WindowGroup, windowKeyOf } from '~/lib/trading/windowGroups';
import { db, tradeAssessments } from '~/server/db';

const SUMMARY_COLUMNS = {
    actualRiskTaken: tradeAssessments.actualRiskTaken,
    createdAt: tradeAssessments.createdAt,
    executionDeviations: tradeAssessments.executionDeviations,
    followedPlan: tradeAssessments.followedPlan,
    grade: tradeAssessments.grade,
    id: tradeAssessments.id,
    outcome: tradeAssessments.outcome,
    outcomeNotes: tradeAssessments.outcomeNotes,
    outcomeR: tradeAssessments.outcomeR,
    planId: tradeAssessments.planId,
    score: tradeAssessments.score,
};

const JOURNAL_COLUMNS = {
    ...SUMMARY_COLUMNS,
    context: sql<unknown>`${tradeAssessments.answers} -> 'context'`.as(
        'context',
    ),
    finals: sql<unknown>`${tradeAssessments.answers} -> 'finals'`.as('finals'),
    mental: sql<unknown>`${tradeAssessments.answers} -> 'mental'`.as('mental'),
    state: sql<unknown>`${tradeAssessments.answers} -> 'state'`.as('state'),
    windows: sql<unknown>`${tradeAssessments.planSnapshot} -> 'windows'`.as(
        'windows',
    ),
};

interface Journal {
    readonly history: JournalEntry[];
    readonly windows: WindowGroup[];
}

export async function loadJournal(
    text: PlanText,
    userId: string,
): Promise<Journal> {
    const rows = await db
        .select(JOURNAL_COLUMNS)
        .from(tradeAssessments)
        .where(eq(tradeAssessments.userId, userId))
        .orderBy(desc(tradeAssessments.createdAt));
    const groups = new Map<string, WindowGroup>();
    const history = rows.map(
        ({ context, finals, mental, state, windows, ...row }): JournalEntry => {
            const answers = readJournalAnswers({
                context,
                finals,
                mental,
                state,
            });
            const planWindows = readPlanWindows(windows);
            for (const window of planWindows) {
                const key = windowKeyOf(window);
                const planIds = new Set(groups.get(key)?.planIds);
                if (row.planId !== null) planIds.add(row.planId);
                groups.set(key, {
                    key,
                    label: shownLabelOf(text, window),
                    planIds: [...planIds],
                    start: window.start,
                });
            }
            const windowId = answers.context?.windowId ?? null;
            const window = planWindows.find(({ id }) => id === windowId);
            const windowLabel =
                window === undefined ? null : shownLabelOf(text, window);
            const isWindowUnreadable =
                answers.context === null ||
                (windowId !== null && windowLabel === null);
            return {
                ...summaryOf(row),
                mentalFlags: MENTAL_FLAGS.filter(
                    (flag) => answers.mental?.[flag] === true,
                ),
                notes: answers.finals?.notes ?? '',
                setupType: answers.state?.setupType ?? null,
                unreadable: [
                    ...(answers.mental === null ? [JournalDetail.Mental] : []),
                    ...(answers.finals === null ? [JournalDetail.Notes] : []),
                    ...(isWindowUnreadable ? [JournalDetail.Window] : []),
                ],
                windowKey: window === undefined ? null : windowKeyOf(window),
                windowLabel,
            };
        },
    );
    return {
        history,
        windows: [...groups.values()],
    };
}

export async function loadRecentTrades(
    userId: string,
    limit: number,
): Promise<TradeSummary[]> {
    const rows = await db
        .select(SUMMARY_COLUMNS)
        .from(tradeAssessments)
        .where(eq(tradeAssessments.userId, userId))
        .orderBy(desc(tradeAssessments.createdAt))
        .limit(limit);
    return rows.map((row) => summaryOf(row));
}

function shownLabelOf(text: PlanText, window: TimeWindow): string {
    return shownWindows(text, [window])[0]?.label ?? window.label;
}

function summaryOf(
    row: Omit<TradeSummary, 'executionDeviations'> & {
        readonly executionDeviations: unknown;
    },
): TradeSummary {
    return {
        ...row,
        executionDeviations: readExecutionDeviations(row.executionDeviations),
    };
}
