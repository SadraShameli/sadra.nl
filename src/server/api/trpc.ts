import * as Sentry from '@sentry/nextjs';
import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { z, ZodError } from 'zod';

import { isAdminOrAbove, isRoot, resolveRole } from '~/lib/auth/roles';
import { auth, type Session } from '~/lib/auth/server';
import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { DEFAULT_LOCALE } from '~/lib/i18n/Locale';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import { withoutSecrets } from '~/lib/observability/Redaction';
import { isPropRejectionSource } from '~/lib/schemas/propAccountOutputs';
import {
    callerMessageOf,
    INTERNAL_ERROR_MESSAGE,
    isStorageFailure,
    isUnexpectedFailure,
} from '~/server/api/callerError';
import { authenticateDevice } from '~/server/api/deviceAuthentication';
import { db } from '~/server/db';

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

function isRootSession(context: ContextType | undefined): boolean {
    const user = context?.session?.user;
    return user !== undefined && isRoot(resolveRole(user.email, user.role));
}

const t = initTRPC.context<typeof createTRPCContext>().create({
    errorFormatter({ ctx, error, shape }) {
        const locale = localeFromHeaders(ctx?.headers ?? new Headers());
        const translate = errorTextIn(locale);
        const isHidden =
            isStorageFailure(error) ||
            (isUnexpectedFailure(error) && !isRootSession(ctx));
        const message = isUnexpectedFailure(error)
            ? translate(shape.message)
            : callerMessageOf(error, translate, locale === DEFAULT_LOCALE);
        return {
            ...shape,
            data: {
                ...shape.data,
                ...(shape.data.stack !== undefined && {
                    stack: withoutSecrets(shape.data.stack),
                }),
                ...(isHidden && { stack: undefined }),
                ...(isPropRejectionSource(error.cause) && {
                    propRejection: error.cause.propRejection,
                }),
                zodError:
                    error.cause instanceof ZodError
                        ? z.treeifyError(error.cause)
                        : null,
            },
            message: isHidden
                ? translate(INTERNAL_ERROR_MESSAGE)
                : withoutSecrets(message),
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
    return next({
        ctx: {
            ...ctx,
            device: await authenticateDevice(ctx),
        },
    });
});
