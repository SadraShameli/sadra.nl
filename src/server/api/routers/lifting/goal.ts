import { TRPCError } from '@trpc/server';
import { and, desc, eq } from 'drizzle-orm';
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
import { liftingExercise, liftingGoal } from '~/server/db';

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

    update: protectedProcedure
        .input(updateGoalInputSchema)
        .mutation(async ({ ctx, input }) => {
            const { id, ...rest } = input;
            if (rest.exerciseId) {
                await assertExerciseVisible(
                    ctx.db,
                    ctx.userId,
                    rest.exerciseId,
                );
            }
            await ctx.db
                .update(liftingGoal)
                .set({
                    exerciseId: rest.exerciseId ?? null,
                    kind: rest.kind,
                    status: rest.status,
                    targetDate: rest.targetDate ?? null,
                    targetValue: rest.targetValue,
                })
                .where(
                    and(
                        eq(liftingGoal.id, id),
                        eq(liftingGoal.userId, ctx.userId),
                    ),
                );
            return { ok: true };
        }),
});
