import 'server-only';
import { TRPCError } from '@trpc/server';
import { and, eq, like } from 'drizzle-orm';

import { errorText } from '~/lib/i18n/ErrorText';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import { textIn } from '~/lib/i18n/textIn';
import {
    type ExerciseRow,
    loadOfficialExercises,
} from '~/lib/lifting/OfficialCatalog';
import {
    customExerciseInputSchema,
    exerciseIdActionSchema,
    exerciseSlugActionSchema,
    listExercisesInputSchema,
    updateCustomExerciseInputSchema,
} from '~/lib/lifting/schemas';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import { type db, liftingExercise, liftingWorkoutExercise } from '~/server/db';

import { exerciseVisibleTo } from './visibility';

const SLUG_NAME_LENGTH = 90;

async function freeSlug(
    database: typeof db,
    userId: string,
    name: string,
): Promise<string> {
    const wanted = slugify(name) || crypto.randomUUID();
    const similar = await database
        .select({ slug: liftingExercise.slug })
        .from(liftingExercise)
        .where(
            and(
                exerciseVisibleTo(userId),
                like(liftingExercise.slug, `${wanted}%`),
            ),
        );
    const taken = new Set(similar.map(({ slug }) => slug));
    if (!taken.has(wanted)) return wanted;
    let copy = 2;
    while (taken.has(`${wanted}-${String(copy)}`)) copy += 1;
    return `${wanted}-${String(copy)}`;
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replaceAll(/[^a-z0-9]+/g, '-')
        .replaceAll(/^-+|-+$/g, '')
        .slice(0, SLUG_NAME_LENGTH);
}

export const liftingExerciseRouter = createTRPCRouter({
    createCustom: protectedProcedure
        .input(customExerciseInputSchema)
        .mutation(async ({ ctx, input }) => {
            const slug = await freeSlug(ctx.db, ctx.userId, input.name);
            const [inserted] = await ctx.db
                .insert(liftingExercise)
                .values({
                    defaultRestSeconds: input.defaultRestSeconds ?? null,
                    equipment: input.equipment,
                    force: input.force,
                    imageUrl: input.imageUrl ?? null,
                    instructions: input.instructions ?? null,
                    isCustom: true,
                    mechanic: input.mechanic,
                    name: input.name,
                    ownerId: ctx.userId,
                    primaryMuscle: input.primaryMuscle,
                    secondaryMuscles: input.secondaryMuscles,
                    slug,
                    tags: input.tags,
                    videoUrl: input.videoUrl ?? null,
                })
                .returning({
                    id: liftingExercise.id,
                    slug: liftingExercise.slug,
                });
            if (!inserted) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.exerciseNotCreated'),
                });
            }
            return inserted;
        }),

    deleteCustom: protectedProcedure
        .input(exerciseIdActionSchema)
        .mutation(async ({ ctx, input }) => {
            const isOwnExercise = and(
                eq(liftingExercise.id, input.id),
                eq(liftingExercise.ownerId, ctx.userId),
                eq(liftingExercise.isCustom, true),
            );
            await ctx.db.transaction(async (tx) => {
                const [exercise] = await tx
                    .select({ id: liftingExercise.id })
                    .from(liftingExercise)
                    .where(isOwnExercise)
                    .for('update');
                if (!exercise) return;
                const [usage] = await tx
                    .select({ id: liftingWorkoutExercise.id })
                    .from(liftingWorkoutExercise)
                    .where(eq(liftingWorkoutExercise.exerciseId, exercise.id))
                    .limit(1);
                if (usage) {
                    throw new TRPCError({
                        code: 'CONFLICT',
                        message: errorText('lifting.exerciseInUse'),
                    });
                }
                await tx.delete(liftingExercise).where(isOwnExercise);
            });
            return { ok: true };
        }),

    get: protectedProcedure
        .input(exerciseSlugActionSchema)
        .query(async ({ ctx, input }) => {
            const row = await ctx.db.query.liftingExercise.findFirst({
                where: and(
                    eq(liftingExercise.slug, input.slug),
                    exerciseVisibleTo(ctx.userId),
                ),
            });
            if (!row) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.exerciseNotFound'),
                });
            }
            return row;
        }),

    list: protectedProcedure
        .input(listExercisesInputSchema)
        .query(async ({ ctx, input }) => {
            const { aliases, rows: officialRows } =
                await loadOfficialExercises();
            const customRows: ExerciseRow[] = input.includeCustom
                ? await ctx.db
                      .select()
                      .from(liftingExercise)
                      .where(eq(liftingExercise.ownerId, ctx.userId))
                : [];

            const merged: ExerciseRow[] = [...officialRows, ...customRows];
            const term = input.search?.trim().toLowerCase();
            const { t } = textIn(localeFromHeaders(ctx.headers), 'lifting');
            const filtered = merged.filter((row) => {
                if (
                    (input.muscle && row.primaryMuscle !== input.muscle) ||
                    (input.equipment && row.equipment !== input.equipment)
                )
                    return false;
                if (term && term.length > 0) {
                    const isNameHit = row.name.toLowerCase().includes(term);
                    const isAliasHit = (aliases[row.id] ?? []).some((a) =>
                        a.includes(term),
                    );
                    const isLabelHit = [
                        t(`labels.muscles.${row.primaryMuscle}`),
                        t(`labels.equipment.${row.equipment}`),
                    ].some((label) => label.toLowerCase().includes(term));
                    if (!isNameHit && !isAliasHit && !isLabelHit) return false;
                }
                return true;
            });

            filtered.sort((a, b) => {
                if (a.isCustom !== b.isCustom) return a.isCustom ? -1 : 1;
                return a.name.localeCompare(b.name);
            });

            return filtered.slice(input.offset, input.offset + input.limit);
        }),

    updateCustom: protectedProcedure
        .input(updateCustomExerciseInputSchema)
        .mutation(async ({ ctx, input }) => {
            const { id, ...rest } = input;
            await ctx.db
                .update(liftingExercise)
                .set({
                    defaultRestSeconds: rest.defaultRestSeconds,
                    equipment: rest.equipment,
                    force: rest.force,
                    imageUrl: rest.imageUrl,
                    instructions: rest.instructions,
                    mechanic: rest.mechanic,
                    name: rest.name,
                    primaryMuscle: rest.primaryMuscle,
                    secondaryMuscles: rest.secondaryMuscles,
                    tags: rest.tags,
                    updatedAt: new Date(),
                    videoUrl: rest.videoUrl,
                })
                .where(
                    and(
                        eq(liftingExercise.id, id),
                        eq(liftingExercise.ownerId, ctx.userId),
                        eq(liftingExercise.isCustom, true),
                    ),
                );
            return { ok: true };
        }),
});
