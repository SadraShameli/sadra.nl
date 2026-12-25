import 'server-only';
import { TRPCError } from '@trpc/server';
import { and, asc, eq, getTableColumns, inArray, max, sql } from 'drizzle-orm';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    idActionSchema,
    reorderRoutinesInputSchema,
    routineInputSchema,
    storedRoutineBlocksSchema,
    updateRoutineInputSchema,
} from '~/lib/lifting/schemas';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import { liftingRoutine, liftingWorkout } from '~/server/db';

export const liftingRoutineRouter = createTRPCRouter({
    create: protectedProcedure
        .input(routineInputSchema)
        .mutation(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .insert(liftingRoutine)
                .values({
                    blocks: input.blocks,
                    name: input.name,
                    userId: ctx.userId,
                })
                .returning({ id: liftingRoutine.id });
            if (!row) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.routineNotCreated'),
                });
            }
            return row;
        }),

    delete: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db
                .delete(liftingRoutine)
                .where(
                    and(
                        eq(liftingRoutine.id, input.id),
                        eq(liftingRoutine.userId, ctx.userId),
                    ),
                );
            return { ok: true };
        }),

    list: protectedProcedure.query(async ({ ctx }) => {
        const routines = await ctx.db
            .select({
                ...getTableColumns(liftingRoutine),
                lastStartedAt: max(liftingWorkout.startedAt).as(
                    'last_started_at',
                ),
            })
            .from(liftingRoutine)
            .leftJoin(
                liftingWorkout,
                and(
                    eq(liftingWorkout.routineId, liftingRoutine.id),
                    eq(liftingWorkout.userId, ctx.userId),
                ),
            )
            .where(eq(liftingRoutine.userId, ctx.userId))
            .groupBy(liftingRoutine.id)
            .orderBy(asc(liftingRoutine.sortOrder), asc(liftingRoutine.name));
        return routines.map((routine) => ({
            ...routine,
            blocks:
                storedRoutineBlocksSchema.safeParse(routine.blocks).data ??
                null,
        }));
    }),

    reorder: protectedProcedure
        .input(reorderRoutinesInputSchema)
        .mutation(async ({ ctx, input }) => {
            if (input.orderedIds.length === 0) return { ok: true };
            const caseChunks = input.orderedIds.map(
                (id, index) =>
                    sql`WHEN ${liftingRoutine.id} = ${id} THEN ${index}`,
            );
            await ctx.db
                .update(liftingRoutine)
                .set({
                    sortOrder: sql`CASE ${sql.join(caseChunks, sql.raw(' '))} END`,
                })
                .where(
                    and(
                        eq(liftingRoutine.userId, ctx.userId),
                        inArray(liftingRoutine.id, input.orderedIds),
                    ),
                );
            return { ok: true };
        }),

    update: protectedProcedure
        .input(updateRoutineInputSchema)
        .mutation(async ({ ctx, input }) => {
            const { id, sortOrder, ...rest } = input;
            await ctx.db
                .update(liftingRoutine)
                .set({
                    ...rest,
                    sortOrder: sortOrder ?? undefined,
                    updatedAt: new Date(),
                })
                .where(
                    and(
                        eq(liftingRoutine.id, id),
                        eq(liftingRoutine.userId, ctx.userId),
                    ),
                );
            return { ok: true };
        }),
});
