import * as Sentry from '@sentry/nextjs';
import { initTRPC, TRPCError } from '@trpc/server';
import { and, eq, isNull } from 'drizzle-orm';
import superjson from 'superjson';
import { z, ZodError } from 'zod';

import { isAdminOrAbove, isRoot, resolveRole } from '~/lib/auth/roles';
import { auth, type Session } from '~/lib/auth/server';
import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { issueListText } from '~/lib/i18n/issueListText';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import { isPropRejectionSource } from '~/lib/schemas/propAccountOutputs';
import { db } from '~/server/db';
import { device } from '~/server/db/schemas/iot';
import { hashDeviceToken } from '~/server/helpers/device-token';

export const createTRPCContext = async ({
    headers,
    readSession,
}: {
    headers: Headers;
    readSession?: () => Promise<null | Session>;
}) => {
    const session = readSession
        ? await readSession()
        : await auth.api.getSession({ headers });
    return { db, headers, session };
};

export type ContextType = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<typeof createTRPCContext>().create({
    errorFormatter({ ctx, error, shape }) {
        const translate = errorTextIn(
            localeFromHeaders(ctx?.headers ?? new Headers()),
        );
        return {
            ...shape,
            data: {
                ...shape.data,
                ...(isPropRejectionSource(error.cause) && {
                    propRejection: error.cause.propRejection,
                }),
                zodError:
                    error.cause instanceof ZodError
                        ? z.treeifyError(error.cause)
                        : null,
            },
            message:
                error.cause instanceof ZodError &&
                error.cause.message === shape.message
                    ? issueListText(error.cause, translate)
                    : translate(shape.message),
        };
    },
    transformer: superjson,
});

export const createCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;

const REPORTABLE_TRPC_CODES = new Set<TRPCError['code']>([
    'INTERNAL_SERVER_ERROR',
    'PARSE_ERROR',
    'TIMEOUT',
]);

const sentryMiddleware = t.middleware(async ({ ctx, next, path, type }) => {
    const userId = ctx.session?.user.id;
    const sentryUser = userId ? { id: userId } : undefined;

    try {
        const result = await next();
        if (!result.ok) {
            const error = result.error;
            if (REPORTABLE_TRPC_CODES.has(error.code)) {
                Sentry.captureException(error, {
                    tags: { trpc_path: path, trpc_type: type },
                    user: sentryUser,
                });
            }
        }
        return result;
    } catch (error) {
        Sentry.captureException(error, {
            tags: { trpc_path: path, trpc_type: type },
            user: sentryUser,
        });
        throw error;
    }
});

const tracedProcedure = t.procedure.use(sentryMiddleware);

export const publicProcedure = tracedProcedure;

export const protectedProcedure = tracedProcedure.use(({ ctx, next }) => {
    if (!ctx.session?.user.id) {
        throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: errorText('trpc.unauthorized'),
        });
    }
    return next({
        ctx: {
            ...ctx,
            session: ctx.session,
            userId: ctx.session.user.id,
        },
    });
});

export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
    const effective = resolveRole(
        ctx.session.user.email,
        ctx.session.user.role,
    );
    if (!isAdminOrAbove(effective)) {
        throw new TRPCError({
            code: 'FORBIDDEN',
            message: errorText('trpc.forbidden'),
        });
    }
    return next();
});

export const rootProcedure = protectedProcedure.use(({ ctx, next }) => {
    const effective = resolveRole(
        ctx.session.user.email,
        ctx.session.user.role,
    );
    if (!isRoot(effective)) {
        throw new TRPCError({
            code: 'FORBIDDEN',
            message: errorText('trpc.forbidden'),
        });
    }
    return next();
});

export const deviceProcedure = tracedProcedure.use(async ({ ctx, next }) => {
    const header =
        ctx.headers.get('authorization') ??
        ctx.headers.get('Authorization') ??
        '';
    const match = /^Bearer\s+(.+)$/i.exec(header.trim());
    if (!match?.[1]) {
        throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Missing device bearer token',
        });
    }
    const tokenHash = await hashDeviceToken(match[1].trim());

    const [row] = await ctx.db
        .select({
            device_id: device.device_id,
            id: device.id,
            location_id: device.location_id,
            loudness_threshold: device.loudness_threshold,
            name: device.name,
        })
        .from(device)
        .where(
            and(
                eq(device.token_hash, tokenHash),
                isNull(device.token_revoked_at),
            ),
        )
        .limit(1);

    if (!row) {
        throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid or revoked device token',
        });
    }

    return next({
        ctx: {
            ...ctx,
            device: row,
        },
    });
});
