import 'server-only';
import { TRPCError } from '@trpc/server';
import { and, asc, eq, ne } from 'drizzle-orm';

import { errorText } from '~/lib/i18n/ErrorText';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import { textIn } from '~/lib/i18n/textIn';
import {
    programDayName,
    programDescription,
    programName,
} from '~/lib/lifting/programs/BuiltInProgramText';
import { positionWithin } from '~/lib/lifting/programs/programPosition';
import {
    customProgramInputSchema,
    enrollProgramInputSchema,
    exerciseSlugActionSchema,
    idActionSchema,
    updateCustomProgramInputSchema,
    updateUserProgramInputSchema,
} from '~/lib/lifting/schemas';
import { USER_PROGRAM_STATUS } from '~/lib/lifting/types';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import { liftingProgram, liftingUserProgram } from '~/server/db';

import { programVisibleTo } from './visibility';

const NAME_LENGTH = 128;
const SLUG_NAME_LENGTH = 80;

export const liftingProgramRouter = createTRPCRouter({
    advance: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            const enrollment = await ctx.db.query.liftingUserProgram.findFirst({
                where: (u, { and: a, eq: equals }) =>
                    a(equals(u.id, input.id), equals(u.userId, ctx.userId)),
                with: { program: true },
            });
            if (!enrollment) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.enrollmentNotFound'),
                });
            }
            const week =
                enrollment.program.schedule.weeks[enrollment.currentWeek - 1];
            if (!week) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: errorText('lifting.programWeekInvalid'),
                });
            }
            let nextDay = enrollment.currentDay + 1;
            let nextWeek = enrollment.currentWeek;
            let status = enrollment.status;
            if (nextDay > week.days.length) {
                nextDay = 1;
                nextWeek += 1;
            }
            if (nextWeek > enrollment.program.schedule.weeks.length) {
                status = USER_PROGRAM_STATUS.COMPLETED;
                nextWeek = enrollment.program.schedule.weeks.length;
                const finalWeek =
                    enrollment.program.schedule.weeks[nextWeek - 1];
                nextDay = finalWeek?.days.length ?? 1;
            }
            await ctx.db
                .update(liftingUserProgram)
                .set({
                    currentDay: nextDay,
                    currentWeek: nextWeek,
                    status,
                    updatedAt: new Date(),
                })
                .where(
                    and(
                        eq(liftingUserProgram.id, input.id),
                        eq(liftingUserProgram.userId, ctx.userId),
                    ),
                );
            return { currentDay: nextDay, currentWeek: nextWeek, status };
        }),

    cloneToCustom: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            const program = await ctx.db.query.liftingProgram.findFirst({
                where: and(
                    eq(liftingProgram.id, input.id),
                    programVisibleTo(ctx.userId),
                ),
            });
            if (!program) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.programNotFound'),
                });
            }
            const locale = localeFromHeaders(ctx.headers);
            const { t } = textIn(locale, 'lifting');
            const common = textIn(locale, 'common');
            const slug = `${program.slug.slice(0, SLUG_NAME_LENGTH)}-copy-${Date.now().toString(36)}`;
            const [row] = await ctx.db
                .insert(liftingProgram)
                .values({
                    category: program.category,
                    daysPerWeek: program.daysPerWeek,
                    description: programDescription(t, program),
                    isOfficial: false,
                    isPublic: false,
                    lengthWeeks: program.lengthWeeks,
                    name: t('programs.copyName', {
                        name: programName(common.t, program.name),
                    }).slice(0, NAME_LENGTH),
                    ownerId: ctx.userId,
                    schedule: {
                        weeks: program.schedule.weeks.map((week) => ({
                            ...week,
                            days: week.days.map((day) => ({
                                ...day,
                                name: programDayName(t, day.name),
                            })),
                        })),
                    },
                    slug,
                })
                .returning({
                    id: liftingProgram.id,
                    slug: liftingProgram.slug,
                });
            if (!row) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.programNotCloned'),
                });
            }
            return row;
        }),

    createCustom: protectedProcedure
        .input(customProgramInputSchema)
        .mutation(async ({ ctx, input }) => {
            const baseSlug = input.name
                .toLowerCase()
                .replaceAll(/[^a-z0-9]+/g, '-')
                .replaceAll(/^-+|-+$/g, '')
                .slice(0, SLUG_NAME_LENGTH);
            const slug = `${baseSlug || 'program'}-${Date.now().toString(36)}`;
            const [row] = await ctx.db
                .insert(liftingProgram)
                .values({
                    category: input.category,
                    daysPerWeek: input.daysPerWeek,
                    description: input.description ?? null,
                    isOfficial: false,
                    isPublic: false,
                    lengthWeeks: input.lengthWeeks,
                    name: input.name,
                    ownerId: ctx.userId,
                    schedule: input.schedule,
                    slug,
                })
                .returning({
                    id: liftingProgram.id,
                    slug: liftingProgram.slug,
                });
            if (!row) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.programNotCreated'),
                });
            }
            return row;
        }),

    deleteCustom: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db
                .delete(liftingProgram)
                .where(
                    and(
                        eq(liftingProgram.id, input.id),
                        eq(liftingProgram.ownerId, ctx.userId),
                        eq(liftingProgram.isOfficial, false),
                    ),
                );
            return { ok: true };
        }),

    enroll: protectedProcedure
        .input(enrollProgramInputSchema)
        .mutation(async ({ ctx, input }) => {
            const program = await ctx.db.query.liftingProgram.findFirst({
                where: and(
                    eq(liftingProgram.id, input.programId),
                    programVisibleTo(ctx.userId),
                ),
            });
            if (!program) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.programNotFound'),
                });
            }
            await ctx.db
                .update(liftingUserProgram)
                .set({ status: USER_PROGRAM_STATUS.PAUSED })
                .where(isActiveFor(ctx.userId));
            const [row] = await ctx.db
                .insert(liftingUserProgram)
                .values({
                    oneRepMaxes: input.oneRepMaxes,
                    programId: input.programId,
                    startDate: input.startDate,
                    userId: ctx.userId,
                })
                .returning({ id: liftingUserProgram.id });
            if (!row) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: errorText('lifting.enrollFailed'),
                });
            }
            return row;
        }),

    get: protectedProcedure
        .input(exerciseSlugActionSchema)
        .query(async ({ ctx, input }) => {
            const row = await ctx.db.query.liftingProgram.findFirst({
                where: and(
                    eq(liftingProgram.slug, input.slug),
                    programVisibleTo(ctx.userId),
                ),
            });
            if (!row) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('lifting.programNotFound'),
                });
            }
            return row;
        }),

    listMine: protectedProcedure.query(async ({ ctx }) => {
        const owned = await ctx.db
            .select()
            .from(liftingProgram)
            .where(eq(liftingProgram.ownerId, ctx.userId))
            .orderBy(asc(liftingProgram.name));
        const enrollments = await ctx.db
            .select()
            .from(liftingUserProgram)
            .where(eq(liftingUserProgram.userId, ctx.userId));
        return { enrollments, owned };
    }),

    unenroll: protectedProcedure
        .input(idActionSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db
                .delete(liftingUserProgram)
                .where(
                    and(
                        eq(liftingUserProgram.id, input.id),
                        eq(liftingUserProgram.userId, ctx.userId),
                    ),
                );
            return { ok: true };
        }),

    updateCustom: protectedProcedure
        .input(updateCustomProgramInputSchema)
        .mutation(async ({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const [row] = await tx
                    .update(liftingProgram)
                    .set({
                        category: input.category,
                        daysPerWeek: input.daysPerWeek,
                        description: input.description ?? null,
                        lengthWeeks: input.lengthWeeks,
                        name: input.name,
                        schedule: input.schedule,
                        updatedAt: new Date(),
                    })
                    .where(
                        and(
                            eq(liftingProgram.id, input.id),
                            eq(liftingProgram.ownerId, ctx.userId),
                            eq(liftingProgram.isOfficial, false),
                        ),
                    )
                    .returning({ slug: liftingProgram.slug });
                if (!row) {
                    throw new TRPCError({
                        code: 'NOT_FOUND',
                        message: errorText('lifting.programNotFound'),
                    });
                }
                const enrollments = await tx
                    .select({
                        day: liftingUserProgram.currentDay,
                        id: liftingUserProgram.id,
                        week: liftingUserProgram.currentWeek,
                    })
                    .from(liftingUserProgram)
                    .where(
                        and(
                            eq(liftingUserProgram.programId, input.id),
                            eq(liftingUserProgram.userId, ctx.userId),
                        ),
                    );
                for (const { id, ...position } of enrollments) {
                    const { day, week } = positionWithin(
                        input.schedule,
                        position,
                    );
                    if (day === position.day && week === position.week)
                        continue;
                    await tx
                        .update(liftingUserProgram)
                        .set({
                            currentDay: day,
                            currentWeek: week,
                            updatedAt: new Date(),
                        })
                        .where(
                            and(
                                eq(liftingUserProgram.id, id),
                                eq(liftingUserProgram.userId, ctx.userId),
                            ),
                        );
                }
                return row;
            }),
        ),

    updateEnrollment: protectedProcedure
        .input(updateUserProgramInputSchema)
        .mutation(async ({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const { id, ...rest } = input;
                const updatedAt = new Date();
                const [updated] = await tx
                    .update(liftingUserProgram)
                    .set({ ...rest, updatedAt })
                    .where(
                        and(
                            eq(liftingUserProgram.id, id),
                            eq(liftingUserProgram.userId, ctx.userId),
                        ),
                    )
                    .returning({ id: liftingUserProgram.id });
                if (updated === undefined) {
                    throw new TRPCError({
                        code: 'NOT_FOUND',
                        message: errorText('lifting.enrollmentNotFound'),
                    });
                }
                if (rest.status === USER_PROGRAM_STATUS.ACTIVE) {
                    await tx
                        .update(liftingUserProgram)
                        .set({ status: USER_PROGRAM_STATUS.PAUSED, updatedAt })
                        .where(
                            and(
                                isActiveFor(ctx.userId),
                                ne(liftingUserProgram.id, id),
                            ),
                        );
                }
                return { ok: true };
            }),
        ),
});

function isActiveFor(userId: string) {
    return and(
        eq(liftingUserProgram.userId, userId),
        eq(liftingUserProgram.status, USER_PROGRAM_STATUS.ACTIVE),
    );
}
