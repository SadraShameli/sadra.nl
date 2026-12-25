import { TRPCError } from '@trpc/server';
import { and, desc, eq, inArray, isNotNull, max, ne } from 'drizzle-orm';
import 'server-only';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    goalInputSchema,
    idActionSchema,
    listGoalsInputSchema,
    updateGoalInputSchema,
} from '~/lib/lifting/schemas';
import { GOAL_STATUS } from '~/lib/lifting/types';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import {
    type db,
    liftingExercise,
    liftingGoal,
    liftingMeasurement,
    liftingSet,
    liftingWorkout,
    liftingWorkoutExercise,
} from '~/server/db';

import { assertExerciseVisible, exerciseVisibleTo } from './visibility';

export const liftingGoalRouter = createTRPCRouter({
    create: protectedProcedure
        .input(goalInputSchema)
        .mutation(async ({ ctx, input }) => {
            if (input.exerciseId) {
                await assertExerciseVisible(
                    ctx.db,
                    ctx.userId,
                    input.exerciseId,
                );
            }
            const [row] = await ctx.db
                .insert(liftingGoal)
                .values({
                    exerciseId: input.exerciseId ?? null,
                    kind: input.kind,
                    targetDate: input.targetDate ?? null,
                    targetValue: input.targetValue,
                    userId: ctx.userId,
                })
                .returning({ id: liftingGoal.id });
            if (!row) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.goalNotCreated'),
                });
            }
            return row;
        }),

    delete: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db
                .delete(liftingGoal)
                .where(
                    and(
                        eq(liftingGoal.id, input.id),
                        eq(liftingGoal.userId, ctx.userId),
                    ),
                );
            return { ok: true };
        }),

    list: protectedProcedure
        .input(listGoalsInputSchema)
        .query(async ({ ctx, input }) => {
            const filters = [
                eq(liftingGoal.userId, ctx.userId),
                ...(input.status ? [eq(liftingGoal.status, input.status)] : []),
            ];
            const rows = await ctx.db
                .select({
                    achievedAt: liftingGoal.achievedAt,
                    createdAt: liftingGoal.createdAt,
                    exerciseId: liftingGoal.exerciseId,
                    exerciseName: liftingExercise.name,
                    exerciseSlug: liftingExercise.slug,
                    id: liftingGoal.id,
                    kind: liftingGoal.kind,
                    status: liftingGoal.status,
                    targetDate: liftingGoal.targetDate,
                    targetValue: liftingGoal.targetValue,
                    userId: liftingGoal.userId,
                })
                .from(liftingGoal)
                .leftJoin(
                    liftingExercise,
                    and(
                        eq(liftingExercise.id, liftingGoal.exerciseId),
                        exerciseVisibleTo(ctx.userId),
                    ),
                )
                .where(and(...filters))
                .orderBy(desc(liftingGoal.createdAt));
            return rows;
        }),

    markAchieved: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db
                .update(liftingGoal)
                .set({ achievedAt: new Date(), status: GOAL_STATUS.ACHIEVED })
                .where(
                    and(
                        eq(liftingGoal.id, input.id),
                        eq(liftingGoal.userId, ctx.userId),
                    ),
                );
            return { ok: true };
        }),

    progress: protectedProcedure.query(async ({ ctx }) => {
        const [exercises, [bodyweight = null]] = await Promise.all([
            loadExerciseBests(ctx.db, ctx.userId),
            ctx.db
                .select({
                    unit: liftingMeasurement.unit,
                    value: liftingMeasurement.valueNumeric,
                })
                .from(liftingMeasurement)
                .where(isWeightOf(ctx.userId))
                .orderBy(desc(liftingMeasurement.takenAt))
                .limit(1),
        ]);
        return { bodyweight, exercises };
    }),

    update: protectedProcedure
        .input(updateGoalInputSchema)
        .mutation(async ({ ctx, input }) => {
            const { id, ...rest } = input;
            const isOwnGoal = and(
                eq(liftingGoal.id, id),
                eq(liftingGoal.userId, ctx.userId),
            );
            const [stored] = await ctx.db
                .select({ exerciseId: liftingGoal.exerciseId })
                .from(liftingGoal)
                .where(isOwnGoal);
            if (rest.exerciseId && rest.exerciseId !== stored?.exerciseId) {
                await assertExerciseVisible(
                    ctx.db,
                    ctx.userId,
                    rest.exerciseId,
                );
            }
            await ctx.db
                .update(liftingGoal)
                .set({
                    ...(rest.status !== undefined &&
                        rest.status !== GOAL_STATUS.ACHIEVED && {
                            achievedAt: null,
                        }),
                    exerciseId: rest.exerciseId ?? null,
                    kind: rest.kind,
                    status: rest.status,
                    targetDate: rest.targetDate ?? null,
                    targetValue: rest.targetValue,
                })
                .where(isOwnGoal);
            return { ok: true };
        }),
});

function isWeightOf(userId: string) {
    return and(
        eq(liftingMeasurement.userId, userId),
        eq(liftingMeasurement.kind, 'weight'),
    );
}

function loadExerciseBests(database: typeof db, userId: string) {
    const isGoalExercise = and(
        eq(liftingGoal.userId, userId),
        isNotNull(liftingGoal.exerciseId),
    );
    const goalExerciseIds = database
        .select({ id: liftingGoal.exerciseId })
        .from(liftingGoal)
        .where(isGoalExercise);
    const isDoneWorkingSet = and(
        eq(liftingWorkout.userId, userId),
        isNotNull(liftingSet.completedAt),
        ne(liftingSet.type, 'warmup'),
        inArray(liftingWorkoutExercise.exerciseId, goalExerciseIds),
    );
    return database
        .select({
            exerciseId: liftingWorkoutExercise.exerciseId,
            heaviestKg: max(liftingSet.weightKg),
            mostReps: max(liftingSet.reps),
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
        .where(isDoneWorkingSet)
        .groupBy(liftingWorkoutExercise.exerciseId);
}
