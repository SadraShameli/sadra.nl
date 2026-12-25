import { subDays } from 'date-fns';
import { and, count, desc, eq, gte, isNull, type SQL, sql } from 'drizzle-orm';
import 'server-only';

import type { UnitWeight } from '~/lib/lifting/types';

import { type TextContext } from '~/lib/i18n/Translator';
import { workoutName } from '~/lib/lifting/workout-name';
import { localIsoDate } from '~/lib/localDate';
import {
    AccountStage,
    accountStageBreakdown,
    type AccountStageCount,
    type AccountsText,
    isActiveAccountRow,
    paidPayoutCash,
    PayoutStatus,
} from '~/lib/prop-accounts/core';
import {
    PropAccountRepo,
    withPlanRulesChanged,
} from '~/lib/prop-accounts/server';
import { dateKey } from '~/lib/trading/analytics';
import { loadActiveTradingPlan } from '~/lib/trading/loadActiveTradingPlan';
import { isStarterPlan, shownPlanName } from '~/lib/trading/planText';
import {
    readExecutionDeviations,
    readOpenPrepChecks,
} from '~/lib/trading/readStoredRecords';
import { PREP_CHECK_KEYS } from '~/lib/trading/types';
import {
    dailyPreparations,
    db,
    liftingExercise,
    liftingPersonalRecord,
    liftingProgram,
    liftingSet,
    liftingSettings,
    liftingUserProgram,
    liftingWorkout,
    liftingWorkoutExercise,
    tradeAssessments,
} from '~/server/db';
import { propAccount, propPayout } from '~/server/db/schemas/prop';

import type {
    OverviewAssessment,
    OverviewPayout,
    OverviewProgram,
    OverviewRecord,
    OverviewWorkout,
    ProfileOverview,
} from './overview';

import { listAttention } from './AttentionList';
import { SHOWN_TRADES, SHOWN_WORKOUTS } from './overview';

const WINDOW_DAYS = 92;

interface OverviewTexts {
    readonly accounts: AccountsText;
    readonly checklist: TextContext<'tradeChecklist'>;
    readonly lifting: TextContext<'lifting'>;
}

interface ProfileOverviewRequest {
    readonly now: Date;
    readonly userId: string;
}

export async function loadProfileOverview(
    { accounts, checklist, lifting }: OverviewTexts,
    { now, userId }: ProfileOverviewRequest,
): Promise<ProfileOverview> {
    const since = subDays(now, WINDOW_DAYS);
    const [
        assessments,
        missingOutcome,
        openWorkout,
        payouts,
        { isPlanToReview, prep },
        program,
        propAccounts,
        record,
        unitWeight,
        workouts,
    ] = await Promise.all([
        loadAssessments(userId, since),
        loadMissingOutcome(userId),
        loadOpenWorkout(userId),
        loadPayouts(userId, since),
        loadPlanAndPrep(checklist, userId, now),
        loadProgram(userId),
        loadPropAccounts(userId),
        loadNewestRecord(userId),
        loadUnitWeight(userId),
        loadWorkouts(lifting, userId, since),
    ]);
    const active = propAccounts.filter((account) =>
        isActiveAccountRow(account),
    );

    return {
        assessments,
        attention: listAttention(lifting, {
            missingOutcome,
            openWorkout,
            propAccounts,
        }),
        isPlanToReview,
        payouts,
        prep,
        program,
        propAccounts: {
            active: active.length,
            stages: accountStageBreakdown(accounts, stageCountsOf(active)),
        },
        record,
        unitWeight,
        workouts,
    };
}

async function loadAssessments(
    userId: string,
    since: Date,
): Promise<OverviewAssessment[]> {
    const newestFirst = (isListed: SQL | undefined) =>
        db
            .select({
                createdAt: tradeAssessments.createdAt,
                executionDeviations: tradeAssessments.executionDeviations,
                followedPlan: tradeAssessments.followedPlan,
                grade: tradeAssessments.grade,
                id: tradeAssessments.id,
                outcome: tradeAssessments.outcome,
                outcomeR: tradeAssessments.outcomeR,
            })
            .from(tradeAssessments)
            .where(isListed)
            .orderBy(desc(tradeAssessments.createdAt));
    const isOwn = eq(tradeAssessments.userId, userId);
    const recent = await newestFirst(
        and(isOwn, gte(tradeAssessments.createdAt, since)),
    );
    const rows =
        recent.length < SHOWN_TRADES
            ? await newestFirst(isOwn).limit(SHOWN_TRADES)
            : recent;
    return rows.map((row) => ({
        ...row,
        executionDeviations:
            readExecutionDeviations(row.executionDeviations) ?? [],
    }));
}

async function loadMissingOutcome(userId: string) {
    const [newest] = await db
        .select({
            at: tradeAssessments.createdAt,
            count: sql<number>`count(*) over ()`.mapWith(Number).as('count'),
            grade: tradeAssessments.grade,
        })
        .from(tradeAssessments)
        .where(
            and(
                eq(tradeAssessments.userId, userId),
                isNull(tradeAssessments.outcome),
            ),
        )
        .orderBy(desc(tradeAssessments.createdAt))
        .limit(1);
    return newest;
}

async function loadNewestRecord(
    userId: string,
): Promise<null | OverviewRecord> {
    const [record] = await db
        .select({
            achievedAt: liftingPersonalRecord.achievedAt,
            exerciseName: liftingExercise.name,
            exerciseSlug: liftingExercise.slug,
            id: sql<string>`min(${liftingPersonalRecord.id}::text)`.as('id'),
            reps: liftingPersonalRecord.reps,
            weightKg: liftingPersonalRecord.weightKg,
        })
        .from(liftingPersonalRecord)
        .innerJoin(
            liftingExercise,
            eq(liftingExercise.id, liftingPersonalRecord.exerciseId),
        )
        .where(eq(liftingPersonalRecord.userId, userId))
        .groupBy(
            liftingExercise.id,
            liftingPersonalRecord.achievedAt,
            liftingPersonalRecord.reps,
            liftingPersonalRecord.weightKg,
        )
        .orderBy(desc(liftingPersonalRecord.achievedAt))
        .limit(1);
    return record ?? null;
}

async function loadOpenWorkout(userId: string) {
    const [open] = await db
        .select({
            id: liftingWorkout.id,
            name: liftingWorkout.name,
            startedAt: liftingWorkout.startedAt,
        })
        .from(liftingWorkout)
        .where(
            and(
                eq(liftingWorkout.userId, userId),
                isNull(liftingWorkout.endedAt),
            ),
        )
        .orderBy(desc(liftingWorkout.startedAt))
        .limit(1);
    return open;
}

async function loadPayouts(
    userId: string,
    since: Date,
): Promise<OverviewPayout[]> {
    const firstDay = localIsoDate(since);
    const rows = await db
        .select({
            accountLabel: propAccount.label,
            grossCents: propPayout.grossCents,
            netCents: propPayout.netCents,
            paidOn: propPayout.paidOn,
            status: propPayout.status,
        })
        .from(propPayout)
        .innerJoin(
            propAccount,
            and(
                eq(propAccount.id, propPayout.accountId),
                eq(propAccount.userId, propPayout.userId),
            ),
        )
        .where(
            and(
                eq(propPayout.userId, userId),
                eq(propPayout.status, PayoutStatus.Paid),
                gte(propPayout.paidOn, firstDay),
            ),
        )
        .orderBy(desc(propPayout.paidOn), desc(propPayout.createdAt));
    return rows.flatMap(({ accountLabel, ...payout }) => {
        const cash = paidPayoutCash(payout);
        if (!cash?.paidOn) return [];
        return { accountLabel, cents: cash.cents, paidOn: cash.paidOn };
    });
}

async function loadPlanAndPrep(
    text: TextContext<'tradeChecklist'>,
    userId: string,
    now: Date,
): Promise<Pick<ProfileOverview, 'isPlanToReview' | 'prep'>> {
    const date = dateKey(now);
    const isToday = and(
        eq(dailyPreparations.userId, userId),
        eq(dailyPreparations.date, date),
    );
    const [plan, [preparation]] = await Promise.all([
        loadActiveTradingPlan(userId),
        db
            .select({ checks: dailyPreparations.checks })
            .from(dailyPreparations)
            .where(isToday)
            .limit(1),
    ]);
    if (plan === undefined) return { isPlanToReview: true, prep: null };
    return {
        isPlanToReview: isStarterPlan(text, {
            ...plan,
            name: shownPlanName(text, plan.name),
        }),
        prep: {
            date,
            openChecks: readOpenPrepChecks(preparation?.checks),
            totalChecks: PREP_CHECK_KEYS.length,
        },
    };
}

async function loadProgram(userId: string): Promise<null | OverviewProgram> {
    const [program] = await db
        .select({
            day: liftingUserProgram.currentDay,
            name: liftingProgram.name,
            week: liftingUserProgram.currentWeek,
        })
        .from(liftingUserProgram)
        .innerJoin(
            liftingProgram,
            eq(liftingProgram.id, liftingUserProgram.programId),
        )
        .where(
            and(
                eq(liftingUserProgram.userId, userId),
                eq(liftingUserProgram.status, 'active'),
            ),
        )
        .orderBy(desc(liftingUserProgram.updatedAt))
        .limit(1);
    return program ?? null;
}

async function loadPropAccounts(userId: string) {
    return withPlanRulesChanged(
        await new PropAccountRepo(db, userId).listAccounts({
            includeArchived: false,
        }),
    );
}

async function loadUnitWeight(userId: string): Promise<UnitWeight> {
    const [settings] = await db
        .select({ unitWeight: liftingSettings.unitWeight })
        .from(liftingSettings)
        .where(eq(liftingSettings.userId, userId))
        .limit(1);
    return settings?.unitWeight ?? 'kg';
}

async function loadWorkouts(
    text: TextContext<'lifting'>,
    userId: string,
    since: Date,
): Promise<OverviewWorkout[]> {
    const newestFirst = (isListed: SQL | undefined) =>
        db
            .select({
                endedAt: liftingWorkout.endedAt,
                id: liftingWorkout.id,
                name: liftingWorkout.name,
                setCount: count(liftingSet.id).as('set_count'),
                startedAt: liftingWorkout.startedAt,
            })
            .from(liftingWorkout)
            .leftJoin(
                liftingWorkoutExercise,
                eq(liftingWorkoutExercise.workoutId, liftingWorkout.id),
            )
            .leftJoin(
                liftingSet,
                eq(liftingSet.workoutExerciseId, liftingWorkoutExercise.id),
            )
            .where(isListed)
            .groupBy(liftingWorkout.id)
            .orderBy(desc(liftingWorkout.startedAt));
    const isOwn = eq(liftingWorkout.userId, userId);
    const recent = await newestFirst(
        and(isOwn, gte(liftingWorkout.startedAt, since)),
    );
    const finished = recent.filter(({ endedAt }) => endedAt !== null);
    const rows =
        finished.length < SHOWN_WORKOUTS
            ? await newestFirst(isOwn).limit(SHOWN_WORKOUTS + 1)
            : recent;
    return rows.map((row) => ({ ...row, name: workoutName(text, row) }));
}

function stageCountsOf(
    accounts: readonly { readonly stage: AccountStage }[],
): AccountStageCount[] {
    return Object.values(AccountStage)
        .map((stage) => ({
            count: accounts.filter((account) => account.stage === stage).length,
            stage,
        }))
        .filter((entry) => entry.count > 0);
}
