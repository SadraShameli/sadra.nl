import { subDays } from 'date-fns';
import {
    and,
    count,
    desc,
    eq,
    gte,
    inArray,
    isNotNull,
    isNull,
    type SQL,
    sql,
} from 'drizzle-orm';
import 'server-only';

import type { UnitWeight } from '~/lib/lifting/types';

import { activeSessionFilter } from '~/lib/auth/activeSessionFilter';
import { type TextContext } from '~/lib/i18n/Translator';
import { workoutName } from '~/lib/lifting/workout-name';
import { PayoutStatus } from '~/lib/prop-accounts';
import {
    PropAccountRepo,
    withPlanRulesChanged,
} from '~/lib/prop-accounts/server';
import { dateKey } from '~/lib/trading/analytics';
import { loadActiveTradingPlan } from '~/lib/trading/loadActiveTradingPlan';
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
    liftingSet,
    liftingSettings,
    liftingWorkout,
    liftingWorkoutExercise,
    tradeAssessments,
    tradingPlans,
} from '~/server/db';
import { session, user } from '~/server/db/schemas/auth';
import { device } from '~/server/db/schemas/iot';
import { propAccount, propPayout } from '~/server/db/schemas/prop';

import type {
    OverviewAssessment,
    OverviewPrep,
    OverviewRecord,
    OverviewTotals,
    OverviewWorkout,
    ProfileOverview,
} from './overview';

import { ACTIVITY_LIMIT, mergeActivity, type PaidPayout } from './ActivityFeed';
import { listAttention } from './AttentionList';

const ASSESSMENT_WINDOW_DAYS = 92;
const WORKOUT_WINDOW_DAYS = 8;
const RECORD_LIMIT = 3;

type LiftingText = TextContext<'lifting'>;

interface ProfileOverviewRequest {
    readonly isAdmin: boolean;
    readonly now: Date;
    readonly userId: string;
}

class OverviewUserMissingError extends Error {
    constructor() {
        super('The signed-in user has no row in the user table');
        this.name = 'OverviewUserMissingError';
    }
}

export async function loadProfileOverview(
    text: LiftingText,
    { isAdmin, now, userId }: ProfileOverviewRequest,
): Promise<ProfileOverview> {
    const assessmentsSince = subDays(now, ASSESSMENT_WINDOW_DAYS);
    const workoutsSince = subDays(now, WORKOUT_WINDOW_DAYS);
    const [
        prep,
        assessments,
        missingOutcome,
        workouts,
        finishedWorkouts,
        openWorkout,
        records,
        payouts,
        propAccounts,
        totals,
        unitWeight,
    ] = await Promise.all([
        loadPrep(userId, now),
        loadAssessments(userId, assessmentsSince),
        loadMissingOutcome(userId),
        loadWorkouts(
            text,
            userId,
            gte(liftingWorkout.startedAt, workoutsSince),
        ),
        loadFinishedWorkouts(text, userId),
        loadOpenWorkout(userId),
        loadRecords(userId),
        loadPaidPayouts(userId),
        loadPropAccounts(userId),
        loadTotals({ isAdmin, now, userId }),
        loadUnitWeight(userId),
    ]);

    return {
        activity: mergeActivity({
            assessments: assessments.filter((row) => row.outcome !== null),
            payouts,
            records,
            workouts: finishedWorkouts,
        }),
        assessments,
        attention: listAttention(text, {
            missingOutcome,
            openWorkout,
            propAccounts,
        }),
        prep,
        records: records.slice(0, RECORD_LIMIT),
        totals: { ...totals, propAccounts: propAccounts.length },
        unitWeight,
        workouts,
    };
}

async function loadAssessments(
    userId: string,
    since: Date,
): Promise<OverviewAssessment[]> {
    const rows = await db
        .select({
            createdAt: tradeAssessments.createdAt,
            executionDeviations: tradeAssessments.executionDeviations,
            followedPlan: tradeAssessments.followedPlan,
            grade: tradeAssessments.grade,
            id: tradeAssessments.id,
            outcome: tradeAssessments.outcome,
        })
        .from(tradeAssessments)
        .where(
            and(
                eq(tradeAssessments.userId, userId),
                gte(tradeAssessments.createdAt, since),
            ),
        )
        .orderBy(desc(tradeAssessments.createdAt));
    return rows.map((row) => ({
        ...row,
        executionDeviations:
            readExecutionDeviations(row.executionDeviations) ?? [],
    }));
}

async function loadFinishedWorkouts(
    text: LiftingText,
    userId: string,
): Promise<OverviewWorkout[]> {
    const newest = db
        .select({ id: liftingWorkout.id })
        .from(liftingWorkout)
        .where(
            and(
                eq(liftingWorkout.userId, userId),
                isNotNull(liftingWorkout.endedAt),
            ),
        )
        .orderBy(desc(liftingWorkout.endedAt))
        .limit(ACTIVITY_LIMIT);
    return namedWorkouts(
        text,
        await workoutQuery(userId, inArray(liftingWorkout.id, newest)).orderBy(
            desc(liftingWorkout.endedAt),
        ),
    );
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

async function loadPaidPayouts(userId: string): Promise<PaidPayout[]> {
    return db
        .select({
            accountId: propPayout.accountId,
            accountLabel: propAccount.label,
            id: propPayout.id,
            paidOn: sql<string>`${propPayout.paidOn}`.as('paid_on'),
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
            ),
        )
        .orderBy(desc(propPayout.paidOn), desc(propPayout.createdAt))
        .limit(ACTIVITY_LIMIT);
}

async function loadPrep(
    userId: string,
    now: Date,
): Promise<null | OverviewPrep> {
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
    if (plan === undefined) return null;
    return {
        date,
        openChecks: readOpenPrepChecks(preparation?.checks),
        planName: plan.name,
        totalChecks: PREP_CHECK_KEYS.length,
    };
}

async function loadPropAccounts(userId: string) {
    return withPlanRulesChanged(
        await new PropAccountRepo(db, userId).listAccounts({
            includeArchived: false,
        }),
    );
}

async function loadRecords(userId: string): Promise<OverviewRecord[]> {
    return db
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
        .limit(ACTIVITY_LIMIT);
}

async function loadTotals({
    isAdmin,
    now,
    userId,
}: ProfileOverviewRequest): Promise<Omit<OverviewTotals, 'propAccounts'>> {
    const [totals] = await db
        .select({
            devices: db.$count(device).as('devices'),
            sessions: db
                .$count(session, activeSessionFilter(userId, now))
                .as('sessions'),
            tradingPlans: db
                .$count(tradingPlans, eq(tradingPlans.userId, userId))
                .as('trading_plans'),
            workouts: db
                .$count(liftingWorkout, eq(liftingWorkout.userId, userId))
                .as('workouts'),
        })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);
    if (totals === undefined) throw new OverviewUserMissingError();
    return { ...totals, devices: isAdmin ? totals.devices : null };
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
    text: LiftingText,
    userId: string,
    condition: SQL,
): Promise<OverviewWorkout[]> {
    return namedWorkouts(
        text,
        await workoutQuery(userId, condition).orderBy(
            desc(liftingWorkout.startedAt),
        ),
    );
}

function namedWorkouts(
    text: LiftingText,
    rows: readonly (Omit<OverviewWorkout, 'name'> & {
        readonly name: null | string;
    })[],
): OverviewWorkout[] {
    return rows.map((row) => ({ ...row, name: workoutName(text, row) }));
}

function workoutQuery(userId: string, condition: SQL) {
    return db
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
        .where(and(eq(liftingWorkout.userId, userId), condition))
        .groupBy(liftingWorkout.id);
}
