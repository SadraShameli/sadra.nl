import 'server-only';
import { TRPCError } from '@trpc/server';
import {
    and,
    count,
    desc,
    eq,
    gte,
    inArray,
    isNotNull,
    isNull,
    lt,
    lte,
    max,
    notExists,
    sql,
} from 'drizzle-orm';

import type { RoutineBlock } from '~/lib/lifting/types';

import { errorText } from '~/lib/i18n/ErrorText';
import { rangeEnd } from '~/lib/lifting/date-range';
import {
    endWorkoutInputSchema,
    exerciseToWorkoutInputSchema,
    idActionSchema,
    listWorkoutsInputSchema,
    reorderWorkoutExercisesInputSchema,
    startWorkoutInputSchema,
    storedRoutineBlocksSchema,
    updateWorkoutInputSchema,
} from '~/lib/lifting/schemas';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import {
    type db,
    liftingExercise,
    liftingSet,
    liftingWorkout,
    liftingWorkoutExercise,
} from '~/server/db';
import {
    isUniqueViolation,
    retryOnUniqueViolation,
} from '~/server/helpers/pg-errors';

import { PrSyncService } from './pr-sync';
import { assertExerciseVisible, exerciseVisibleTo } from './visibility';

interface RoutineExercise {
    readonly id: string;
    readonly isCustom: boolean;
    readonly slug: string;
}

interface WorkoutTotals {
    readonly recordCount: number;
    readonly setCount: number;
    readonly volumeKg: number;
}

const NO_TOTALS: WorkoutTotals = { recordCount: 0, setCount: 0, volumeKg: 0 };

export const liftingWorkoutRouter = createTRPCRouter({
    addExercise: protectedProcedure
        .input(exerciseToWorkoutInputSchema)
        .mutation(async ({ ctx, input }) => {
            const workout = await ctx.db.query.liftingWorkout.findFirst({
                where: (w, { and: a, eq: equals }) =>
                    a(
                        equals(w.id, input.workoutId),
                        equals(w.userId, ctx.userId),
                    ),
            });
            if (!workout) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.workoutNotFound'),
                });
            }
            await assertExerciseVisible(ctx.db, ctx.userId, input.exerciseId);
            const row = await retryOnUniqueViolation(async () => {
                const [previous] = await ctx.db
                    .select({ next: max(liftingWorkoutExercise.order) })
                    .from(liftingWorkoutExercise)
                    .where(
                        eq(liftingWorkoutExercise.workoutId, input.workoutId),
                    );
                const next = previous?.next ?? 0;
                const [inserted] = await ctx.db
                    .insert(liftingWorkoutExercise)
                    .values({
                        exerciseId: input.exerciseId,
                        order: next + 1,
                        supersetGroup: input.supersetGroup ?? null,
                        workoutId: input.workoutId,
                    })
                    .returning({ id: liftingWorkoutExercise.id });
                return inserted;
            });
            if (!row) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.exerciseNotAdded'),
                });
            }
            return { id: row.id };
        }),

    delete: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            const affected = await ctx.db
                .selectDistinct({
                    exerciseId: liftingWorkoutExercise.exerciseId,
                })
                .from(liftingWorkoutExercise)
                .innerJoin(
                    liftingWorkout,
                    eq(liftingWorkout.id, liftingWorkoutExercise.workoutId),
                )
                .where(
                    and(
                        eq(liftingWorkout.id, input.id),
                        eq(liftingWorkout.userId, ctx.userId),
                    ),
                );
            await ctx.db
                .delete(liftingWorkout)
                .where(
                    and(
                        eq(liftingWorkout.id, input.id),
                        eq(liftingWorkout.userId, ctx.userId),
                    ),
                );
            const sync = new PrSyncService(ctx.db);
            await Promise.all(
                affected.map(({ exerciseId }) =>
                    sync.syncExercise(ctx.userId, exerciseId),
                ),
            );
            return { ok: true };
        }),

    discard: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            const loggedSets = ctx.db
                .select({ id: liftingSet.id })
                .from(liftingSet)
                .innerJoin(
                    liftingWorkoutExercise,
                    eq(liftingWorkoutExercise.id, liftingSet.workoutExerciseId),
                )
                .where(eq(liftingWorkoutExercise.workoutId, liftingWorkout.id));
            const [discarded] = await ctx.db
                .delete(liftingWorkout)
                .where(
                    and(
                        eq(liftingWorkout.id, input.id),
                        eq(liftingWorkout.userId, ctx.userId),
                        notExists(loggedSets),
                    ),
                )
                .returning({ id: liftingWorkout.id });
            if (discarded === undefined) {
                throw new TRPCError({
                    code: 'CONFLICT',
                    message: errorText('lifting.workoutNotDiscarded'),
                });
            }
            return { ok: true };
        }),

    duplicate: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            const source = await ctx.db.query.liftingWorkout.findFirst({
                where: (w, { and: a, eq: equals }) =>
                    a(equals(w.id, input.id), equals(w.userId, ctx.userId)),
                with: {
                    exercises: {
                        orderBy: (exercise, { asc: a }) => [a(exercise.order)],
                        with: {
                            sets: { orderBy: (s, { asc: a }) => [a(s.order)] },
                        },
                    },
                },
            });
            if (!source) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.workoutNotFound'),
                });
            }

            const [created] = await ctx.db
                .insert(liftingWorkout)
                .values({
                    name: source.name ?? null,
                    notes: source.notes,
                    userId: ctx.userId,
                })
                .returning({ id: liftingWorkout.id });
            if (!created) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.workoutNotDuplicated'),
                });
            }

            if (source.exercises.length === 0) {
                return { id: created.id };
            }

            const insertedWex = await ctx.db
                .insert(liftingWorkoutExercise)
                .values(
                    source.exercises.map((ex) => ({
                        exerciseId: ex.exerciseId,
                        order: ex.order,
                        supersetGroup: ex.supersetGroup,
                        workoutId: created.id,
                    })),
                )
                .returning({
                    id: liftingWorkoutExercise.id,
                    order: liftingWorkoutExercise.order,
                });

            const idByOrder = new Map(insertedWex.map((w) => [w.order, w.id]));
            const duplicatedSetRows = source.exercises.flatMap((ex) => {
                const wexId = idByOrder.get(ex.order);
                return !wexId || ex.sets.length === 0
                    ? []
                    : ex.sets.map((s) => ({
                          notes: null,
                          order: s.order,
                          reps: s.reps,
                          type: s.type,
                          weightKg: s.weightKg,
                          workoutExerciseId: wexId,
                      }));
            });
            if (duplicatedSetRows.length > 0) {
                const q = ctx.db.insert(liftingSet).values(duplicatedSetRows);
                await q;
            }

            return { id: created.id };
        }),

    end: protectedProcedure
        .input(endWorkoutInputSchema)
        .mutation(async ({ ctx, input }) => {
            const now = new Date();
            const endedAt = input.endedAt ?? now;
            if (endedAt > now) throw invalidEndError();
            const [ended] = await ctx.db
                .update(liftingWorkout)
                .set({ endedAt, updatedAt: now })
                .where(
                    and(
                        eq(liftingWorkout.id, input.id),
                        eq(liftingWorkout.userId, ctx.userId),
                        isNull(liftingWorkout.endedAt),
                        lte(liftingWorkout.startedAt, endedAt),
                    ),
                )
                .returning({ id: liftingWorkout.id });
            if (ended !== undefined) return { endedAt };
            const [stored] = await ctx.db
                .select({ endedAt: liftingWorkout.endedAt })
                .from(liftingWorkout)
                .where(
                    and(
                        eq(liftingWorkout.id, input.id),
                        eq(liftingWorkout.userId, ctx.userId),
                    ),
                );
            if (!stored?.endedAt) throw invalidEndError();
            return { endedAt: stored.endedAt };
        }),

    get: protectedProcedure
        .input(idActionSchema)
        .query(async ({ ctx, input }) => {
            const row = await ctx.db.query.liftingWorkout.findFirst({
                where: (w, { and: a, eq: equals }) =>
                    a(equals(w.id, input.id), equals(w.userId, ctx.userId)),
                with: {
                    exercises: {
                        orderBy: (exercise, { asc: a }) => [a(exercise.order)],
                        with: {
                            exercise: true,
                            sets: { orderBy: (s, { asc: a }) => [a(s.order)] },
                        },
                    },
                },
            });
            if (!row) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.workoutNotFound'),
                });
            }
            return row;
        }),

    getActive: protectedProcedure.query(async ({ ctx }) => {
        const row = await ctx.db.query.liftingWorkout.findFirst({
            where: (w, { and: a, eq: equals, isNull: n }) =>
                a(equals(w.userId, ctx.userId), n(w.endedAt)),
            with: {
                exercises: {
                    orderBy: (exercise, { asc: a }) => [a(exercise.order)],
                    with: {
                        exercise: true,
                        sets: { orderBy: (s, { asc: a }) => [a(s.order)] },
                    },
                },
            },
        });
        return row ?? null;
    }),

    list: protectedProcedure
        .input(listWorkoutsInputSchema)
        .query(async ({ ctx, input }) => {
            const filters = [
                eq(liftingWorkout.userId, ctx.userId),
                ...(input.from
                    ? [gte(liftingWorkout.startedAt, input.from)]
                    : []),
                ...(input.to
                    ? [lt(liftingWorkout.startedAt, rangeEnd(input.to))]
                    : []),
            ];
            const workouts = await ctx.db
                .select()
                .from(liftingWorkout)
                .where(and(...filters))
                .orderBy(desc(liftingWorkout.startedAt))
                .limit(input.limit)
                .offset(input.offset);
            const totals = await loadWorkoutTotals(
                ctx.db,
                workouts.map(({ id }) => id),
            );
            return workouts.map((workout) => ({
                ...workout,
                ...(totals.get(workout.id) ?? NO_TOTALS),
            }));
        }),

    removeExercise: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            const wex = await ctx.db.query.liftingWorkoutExercise.findFirst({
                where: (w, { eq: equals }) => equals(w.id, input.id),
                with: { workout: true },
            });
            if (wex?.workout.userId !== ctx.userId) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.workoutExerciseNotFound'),
                });
            }
            await ctx.db
                .delete(liftingWorkoutExercise)
                .where(eq(liftingWorkoutExercise.id, input.id));
            await new PrSyncService(ctx.db).syncExercise(
                ctx.userId,
                wex.exerciseId,
            );
            return { ok: true };
        }),

    reorderExercises: protectedProcedure
        .input(reorderWorkoutExercisesInputSchema)
        .mutation(async ({ ctx, input }) => {
            const workout = await ctx.db.query.liftingWorkout.findFirst({
                where: (w, { and: a, eq: equals }) =>
                    a(
                        equals(w.id, input.workoutId),
                        equals(w.userId, ctx.userId),
                    ),
            });
            if (!workout) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.workoutNotFound'),
                });
            }
            if (input.orderedIds.length === 0) return { ok: true };
            const negateChunks = input.orderedIds.map(
                (id, index) =>
                    sql`WHEN ${liftingWorkoutExercise.id} = ${id} THEN ${-(index + 1)}`,
            );
            const finalChunks = input.orderedIds.map(
                (id, index) =>
                    sql`WHEN ${liftingWorkoutExercise.id} = ${id} THEN ${index + 1}`,
            );
            const scope = and(
                eq(liftingWorkoutExercise.workoutId, input.workoutId),
                inArray(liftingWorkoutExercise.id, input.orderedIds),
            );
            await ctx.db
                .update(liftingWorkoutExercise)
                .set({
                    order: sql`CASE ${sql.join(negateChunks, sql.raw(' '))} END`,
                })
                .where(scope);
            await ctx.db
                .update(liftingWorkoutExercise)
                .set({
                    order: sql`CASE ${sql.join(finalChunks, sql.raw(' '))} END`,
                })
                .where(scope);
            return { ok: true };
        }),

    start: protectedProcedure
        .input(startWorkoutInputSchema)
        .mutation(async ({ ctx, input }) => {
            const active = await ctx.db
                .select({ id: liftingWorkout.id })
                .from(liftingWorkout)
                .where(
                    and(
                        eq(liftingWorkout.userId, ctx.userId),
                        isNull(liftingWorkout.endedAt),
                    ),
                )
                .limit(1);
            if (active[0]) return { id: active[0].id, resumed: true };

            const exerciseIds =
                input.routineId === undefined
                    ? []
                    : await loadRoutineExerciseIds(
                          ctx.db,
                          ctx.userId,
                          input.routineId,
                      );

            let row: undefined | { id: string };
            try {
                row = await ctx.db.transaction(async (tx) => {
                    const [workout] = await tx
                        .insert(liftingWorkout)
                        .values({
                            name: input.name ?? null,
                            programDayRef: input.programDayRef ?? null,
                            routineId: input.routineId ?? null,
                            userId: ctx.userId,
                        })
                        .returning({ id: liftingWorkout.id });
                    if (workout && exerciseIds.length > 0) {
                        await tx.insert(liftingWorkoutExercise).values(
                            exerciseIds.map(({ exerciseId, order }) => ({
                                exerciseId,
                                order,
                                workoutId: workout.id,
                            })),
                        );
                    }
                    return workout;
                });
            } catch (error) {
                if (!isUniqueViolation(error)) throw error;
                const [existing] = await ctx.db
                    .select({ id: liftingWorkout.id })
                    .from(liftingWorkout)
                    .where(
                        and(
                            eq(liftingWorkout.userId, ctx.userId),
                            isNull(liftingWorkout.endedAt),
                        ),
                    )
                    .limit(1);
                if (existing) return { id: existing.id, resumed: true };
                throw error;
            }
            if (!row) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.workoutNotStarted'),
                });
            }

            return { id: row.id, resumed: false };
        }),

    update: protectedProcedure
        .input(updateWorkoutInputSchema)
        .mutation(async ({ ctx, input }) => {
            const { id, ...rest } = input;
            await ctx.db
                .update(liftingWorkout)
                .set({ ...rest, updatedAt: new Date() })
                .where(
                    and(
                        eq(liftingWorkout.id, id),
                        eq(liftingWorkout.userId, ctx.userId),
                    ),
                );
            return { ok: true };
        }),
});

function invalidEndError(): TRPCError {
    return new TRPCError({
        code: 'BAD_REQUEST',
        message: errorText('lifting.workoutEndInvalid'),
    });
}

async function loadRoutineExerciseIds(
    database: typeof db,
    userId: string,
    routineId: string,
): Promise<{ exerciseId: string; order: number }[]> {
    const routine = await database.query.liftingRoutine.findFirst({
        where: (r, { and: a, eq: equals }) =>
            a(equals(r.id, routineId), equals(r.userId, userId)),
    });
    if (!routine) return [];
    const blocks = storedRoutineBlocksSchema.safeParse(routine.blocks).data;
    if (!blocks) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('lifting.routineUnreadable'),
        });
    }
    if (blocks.length === 0) return [];
    const slugs = blocks.map((block) => block.exerciseSlug);
    const isRequested = inArray(liftingExercise.slug, slugs);
    const exercises = await database
        .select({
            id: liftingExercise.id,
            isCustom: liftingExercise.isCustom,
            slug: liftingExercise.slug,
        })
        .from(liftingExercise)
        .where(and(exerciseVisibleTo(userId), isRequested));
    const added: { exerciseId: string; order: number }[] = [];
    for (const [index, block] of blocks.entries()) {
        const exerciseId = routineExerciseId(block, exercises);
        if (exerciseId !== undefined)
            added.push({ exerciseId, order: index + 1 });
    }
    return added;
}

async function loadWorkoutTotals(
    database: typeof db,
    workoutIds: readonly string[],
): Promise<ReadonlyMap<string, WorkoutTotals>> {
    if (workoutIds.length === 0) return new Map();
    const rows = await database
        .select({
            recordCount:
                sql<number>`count(*) filter (where ${liftingSet.isPr})`.mapWith(
                    Number,
                ),
            setCount: count(),
            volumeKg:
                sql<number>`coalesce(sum(${liftingSet.weightKg}::double precision * ${liftingSet.reps}), 0)`.mapWith(
                    Number,
                ),
            workoutId: liftingWorkoutExercise.workoutId,
        })
        .from(liftingSet)
        .innerJoin(
            liftingWorkoutExercise,
            eq(liftingWorkoutExercise.id, liftingSet.workoutExerciseId),
        )
        .where(
            and(
                inArray(liftingWorkoutExercise.workoutId, [...workoutIds]),
                isNotNull(liftingSet.completedAt),
            ),
        )
        .groupBy(liftingWorkoutExercise.workoutId);
    return new Map(rows.map(({ workoutId, ...totals }) => [workoutId, totals]));
}

function routineExerciseId(
    block: RoutineBlock,
    exercises: readonly RoutineExercise[],
): string | undefined {
    const isCustom = block.isCustom === true;
    return exercises.find(
        (exercise) =>
            exercise.slug === block.exerciseSlug &&
            exercise.isCustom === isCustom,
    )?.id;
}
