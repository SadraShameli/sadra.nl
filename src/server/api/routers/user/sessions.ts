import { TRPCError } from '@trpc/server';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { UAParser } from 'ua-parser-js';
import { z } from 'zod';

import { activeSessionFilter } from '~/lib/auth/activeSessionFilter';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import { session } from '~/server/db/schemas/auth';

const activeSession = z.object({
    current: z.boolean(),
    device: z.object({ isMobile: z.boolean(), label: z.string() }),
    id: z.string(),
    ipAddress: z.string().nullable(),
    updatedAt: z.date(),
});

const listInput = z.object({ userId: z.string() });
const revokeInput = z.object({
    currentId: z.string(),
    targetId: z.string().min(1).nullable(),
});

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
                .where(activeSessionFilter(ctx.userId, new Date()))
                .orderBy(desc(current), desc(session.updatedAt), session.id);
            if (rows.every((row) => !row.current))
                throw new TRPCError({ code: 'UNAUTHORIZED' });
            return rows.map(({ userAgent, ...row }) => ({
                ...row,
                device: describeUserAgent(userAgent),
            }));
        }),
    revoke: protectedProcedure
        .input(revokeInput)
        .output(z.number())
        .mutation(async ({ ctx, input }) => {
            const currentId = ctx.session.session.id;
            if (input.currentId !== currentId || input.targetId === currentId)
                throw new TRPCError({ code: 'CONFLICT' });
            const ownSessions = activeSessionFilter(ctx.userId, new Date());
            const removed = await ctx.db
                .delete(session)
                .where(
                    and(
                        ownSessions,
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

function describeUserAgent(ua: null | string | undefined): {
    isMobile: boolean;
    label: string;
} {
    if (!ua) return { isMobile: false, label: 'Unknown device' };
    const parsed = new UAParser(ua).getResult();
    const browser = parsed.browser.name ?? 'Browser';
    const os = parsed.os.name ?? 'Unknown OS';
    const isMobile = parsed.device.type === 'mobile';
    return { isMobile, label: `${browser} on ${os}` };
}
