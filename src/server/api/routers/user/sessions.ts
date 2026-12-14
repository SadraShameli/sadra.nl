import { TRPCError } from '@trpc/server';
import { and, desc, eq, gt, ne, sql } from 'drizzle-orm';
import { z } from 'zod';

import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import { session } from '~/server/db/schemas/auth';

const activeSession = z.object({
    current: z.boolean(),
    id: z.string(),
    ipAddress: z.string().nullable(),
    updatedAt: z.date(),
    userAgent: z.string().nullable(),
});

const listInput = z.object({ userId: z.string() });
const revokeInput = z.object({
    currentId: z.string(),
    targetId: z.string().min(1).nullable(),
});
function activeFor(userId: string) {
    return and(eq(session.userId, userId), gt(session.expiresAt, new Date()));
}

export const sessionsRouter = createTRPCRouter({
    list: protectedProcedure
        .input(listInput)
        .output(z.array(activeSession))
        .query(async ({ ctx, input }) => {
            if (ctx.userId !== input.userId)
                throw new TRPCError({ code: 'UNAUTHORIZED' });
            const currentId = ctx.session.session.id;
            const current = sql<boolean>`${session.id} = ${currentId}`;
            const rows = await ctx.db
                .select({
                    current,
                    id: session.id,
                    ipAddress: session.ipAddress,
                    updatedAt: session.updatedAt,
                    userAgent: session.userAgent,
                })
                .from(session)
                .where(activeFor(ctx.userId))
                .orderBy(desc(current), desc(session.updatedAt), session.id);
            if (rows.every((row) => !row.current))
                throw new TRPCError({ code: 'UNAUTHORIZED' });
            return rows;
        }),
    revoke: protectedProcedure
        .input(revokeInput)
        .output(z.number())
        .mutation(async ({ ctx, input }) => {
            const currentId = ctx.session.session.id;
            if (input.currentId !== currentId || input.targetId === currentId)
                throw new TRPCError({ code: 'CONFLICT' });
            const removed = await ctx.db
                .delete(session)
                .where(
                    and(
                        activeFor(ctx.userId),
                        ne(session.id, currentId),
                        input.targetId === null
                            ? undefined
                            : eq(session.id, input.targetId),
                    ),
                )
                .returning({ id: session.id });
            return removed.length;
        }),
});
