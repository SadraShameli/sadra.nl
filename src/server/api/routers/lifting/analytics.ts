import 'server-only';
import {
    and,
    asc,
    desc,
    eq,
    getTableColumns,
    gte,
    isNotNull,
    lt,
} from 'drizzle-orm';

import type { WeekStart } from '~/lib/lifting/types';
import type { db as Database } from '~/server/db';

import { rangeEnd } from '~/lib/lifting/date-range';
import { oneRepMaxCalculator } from '~/lib/lifting/math/one-rep-max';
import { VolumeAnalyzer, type VolumeSet } from '~/lib/lifting/math/volume';
import {
    dateRangeInputSchema,
    exerciseRangeInputSchema,
    idActionSchema,
} from '~/lib/lifting/schemas';
import { WEEK_START_VALUES } from '~/lib/lifting/types';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import {
    liftingExercise,
    liftingPersonalRecord,
    liftingSet,
    liftingWorkout,
    liftingWorkoutExercise,
} from '~/server/db';

const TRAINING_SESSIONS_MAX = 5000;
const RECENT_RECORDS = 5;

async function getUserWeekStart(context: {
    db: typeof Database;
    userId: string;
}): Promise<WeekStart> {
    const settings = await context.db.query.liftingSettings.findFirst({
        columns: { weekStart: true },
        where: (s, { eq: equals }) => equals(s.userId, context.userId),
    });
    const raw = settings?.weekStart ?? 'mon';
    return (WEEK_START_VALUES as readonly string[]).includes(raw) ? raw : 'mon';
}

function isFinishedWorkoutOf(userId: string) {
    return and(
        eq(liftingWorkout.userId, userId),
        isNotNull(liftingWorkout.endedAt),
    );
}

async function loadTrainingSessions(context: {
    db: typeof Database;
    userId: string;
}): Promise<{ sessions: Date[]; weekStart: WeekStart }> {
    const [workouts, weekStart] = await Promise.all([
        context.db
            .select({ startedAt: liftingWorkout.startedAt })
            .from(liftingWorkout)
            .where(eq(liftingWorkout.userId, context.userId))
            .orderBy(desc(liftingWorkout.startedAt))
            .limit(TRAINING_SESSIONS_MAX),
        getUserWeekStart(context),
    ]);
    return { sessions: workouts.map((w) => w.startedAt), weekStart };
}

export const liftingAnalyticsRouter = createTRPCRouter({
    consistency: protectedProcedure.query(async ({ ctx }) => {
        return loadTrainingSessions(ctx);
    }),

    e1rmTrend: protectedProcedure
        .input(exerciseRangeInputSchema)
        .query(async ({ ctx, input }) => {
            const toExclusive = input.to ? rangeEnd(input.to) : undefined;
            const rows = await ctx.db
                .select({
                    reps: liftingSet.reps,
                    startedAt: liftingWorkout.startedAt,
                    weightKg: liftingSet.weightKg,
                })
                .from(liftingSet)
                .innerJoin(
                    liftingWorkoutExercise,
                    eq(liftingWorkoutExercise.id, liftingSet.workoutExerciseId),
                )
                .innerJoin(
                    liftingWorkout,
                    eq(liftingWorkout.id, liftingWorkoutExercise.workoutId),
                )
                .where(
                    and(
                        eq(liftingWorkout.userId, ctx.userId),
                        isNotNull(liftingSet.completedAt),
                        eq(liftingWorkoutExercise.exerciseId, input.exerciseId),
                        ...(input.from
                            ? [gte(liftingWorkout.startedAt, input.from)]
                            : []),
                        ...(toExclusive
                            ? [lt(liftingWorkout.startedAt, toExclusive)]
                            : []),
                    ),
                )
                .orderBy(asc(liftingWorkout.startedAt));

            const bySession = new Map<number, number>();
            for (const row of rows) {
                if (row.weightKg === null || row.reps === null) continue;
                const oneRepMax = oneRepMaxCalculator.estimate(
                    row.weightKg,
                    row.reps,
                );
                if (oneRepMax <= 0) continue;
                const session = row.startedAt.getTime();
                const previous = bySession.get(session) ?? 0;
                if (oneRepMax > previous) bySession.set(session, oneRepMax);
            }
            return [...bySession]
                .toSorted(([a], [b]) => a - b)
                .map(([session, oneRepMax]) => ({
                    e1rm: oneRepMax,
                    startedAt: new Date(session),
                }));
        }),

    frequencyHeatmap: protectedProcedure
        .input(dateRangeInputSchema)
        .query(async ({ ctx, input }) => {
            const toExclusive = rangeEnd(input.to);
            const rows = await ctx.db
                .select({
                    reps: liftingSet.reps,
                    startedAt: liftingWorkout.startedAt,
                    weightKg: liftingSet.weightKg,
                })
                .from(liftingSet)
                .innerJoin(
                    liftingWorkoutExercise,
                    eq(liftingWorkoutExercise.id, liftingSet.workoutExerciseId),
                )
                .innerJoin(
                    liftingWorkout,
                    eq(liftingWorkout.id, liftingWorkoutExercise.workoutId),
                )
                .where(
                    and(
                        eq(liftingWorkout.userId, ctx.userId),
                        isNotNull(liftingSet.completedAt),
                        gte(liftingWorkout.startedAt, input.from),
                        lt(liftingWorkout.startedAt, toExclusive),
                    ),
                );
            const bySession = new Map<number, number>();
            for (const r of rows) {
                if (r.weightKg === null || r.reps === null) continue;
                const session = r.startedAt.getTime();
                bySession.set(
                    session,
                    (bySession.get(session) ?? 0) + r.weightKg * r.reps,
                );
            }
            return [...bySession].map(([session, tonnageKg]) => ({
                startedAt: new Date(session),
                tonnageKg,
            }));
        }),

    prTimeline: protectedProcedure
        .input(idActionSchema)
        .query(async ({ ctx, input }) => {
            return ctx.db
                .select()
                .from(liftingPersonalRecord)
                .where(
                    and(
                        eq(liftingPersonalRecord.userId, ctx.userId),
                        eq(liftingPersonalRecord.exerciseId, input.id),
                    ),
                )
                .orderBy(desc(liftingPersonalRecord.achievedAt));
        }),

    summaryHero: protectedProcedure.query(async ({ ctx }) => {
        const [[lastWorkout = null], recentPrs, training] = await Promise.all([
            ctx.db
                .select({
                    endedAt: liftingWorkout.endedAt,
                    id: liftingWorkout.id,
                    name: liftingWorkout.name,
                    startedAt: liftingWorkout.startedAt,
                })
                .from(liftingWorkout)
                .where(isFinishedWorkoutOf(ctx.userId))
                .orderBy(desc(liftingWorkout.startedAt))
                .limit(1),
            ctx.db
                .select({
                    ...getTableColumns(liftingPersonalRecord),
                    exerciseName: liftingExercise.name,
                    exerciseSlug: liftingExercise.slug,
                })
                .from(liftingPersonalRecord)
                .innerJoin(
                    liftingExercise,
                    eq(liftingExercise.id, liftingPersonalRecord.exerciseId),
                )
                .where(eq(liftingPersonalRecord.userId, ctx.userId))
                .orderBy(desc(liftingPersonalRecord.achievedAt))
                .limit(RECENT_RECORDS),
            loadTrainingSessions(ctx),
        ]);
        return { lastWorkout, recentPrs, ...training };
    }),

    volumePerMuscle: protectedProcedure
        .input(dateRangeInputSchema)
        .query(async ({ ctx, input }) => {
            const toExclusive = rangeEnd(input.to);
            const rows = await ctx.db
                .select({
                    primaryMuscle: liftingExercise.primaryMuscle,
                    reps: liftingSet.reps,
                    secondaryMuscles: liftingExercise.secondaryMuscles,
                    type: liftingSet.type,
                    weightKg: liftingSet.weightKg,
                })
                .from(liftingSet)
                .innerJoin(
                    liftingWorkoutExercise,
                    eq(liftingWorkoutExercise.id, liftingSet.workoutExerciseId),
                )
                .innerJoin(
                    liftingExercise,
                    eq(liftingExercise.id, liftingWorkoutExercise.exerciseId),
                )
                .innerJoin(
                    liftingWorkout,
                    eq(liftingWorkout.id, liftingWorkoutExercise.workoutId),
                )
                .where(
                    and(
                        eq(liftingWorkout.userId, ctx.userId),
                        isNotNull(liftingSet.completedAt),
                        gte(liftingWorkout.startedAt, input.from),
                        lt(liftingWorkout.startedAt, toExclusive),
                    ),
                );

            const sets: VolumeSet[] = rows.map((r) => ({
                primaryMuscle: r.primaryMuscle,
                reps: r.reps,
                secondaryMuscles: r.secondaryMuscles,
                type: r.type,
                weightKg: r.weightKg,
            }));
            const analyzer = new VolumeAnalyzer();
            return {
                setsByRepRange: analyzer.setsByRepRange(sets),
                setsPerMuscle: analyzer.setsPerMuscle(sets),
                tonnageKg: analyzer.tonnage(sets),
            };
        }),
});
