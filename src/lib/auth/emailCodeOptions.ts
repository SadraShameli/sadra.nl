import type { BetterAuthOptions, BetterAuthPlugin } from 'better-auth';

import { APIError, createAuthMiddleware, isAPIError } from 'better-auth/api';
import { emailOTP } from 'better-auth/plugins';
import { createHash, createHmac } from 'node:crypto';
import { z } from 'zod';

import type { isWithinRateLimit } from '~/lib/observability/rate-limit';

import { AuthErrorCode } from '~/lib/auth/AuthErrorCode';
import {
    EMAIL_CODE_LENGTH,
    EMAIL_CODE_LIFETIME_SECONDS,
    EmailLink,
} from '~/lib/auth/EmailLink';
import {
    type CodeEmailLink,
    isReplacedLink,
    retireCodes,
    retireSignInLinks,
} from '~/lib/auth/mailProofs';
import { retryOnPoolConnectionTimeout } from '~/server/db/retryOnPoolConnectionTimeout';

export enum EmailCodePath {
    SignIn = '/sign-in/email-otp',
    Verify = '/email-otp/verify-email',
}

export const EMAIL_CODE_ATTEMPTS = 3;
export const ADDRESS_ATTEMPTS = 10;

const ADDRESS_WINDOW_SECONDS = 60 * 60;

const EMAIL_CODE_PATHS: ReadonlySet<string> = new Set(
    Object.values(EmailCodePath),
);

const REJECTED_CODE = {
    code: 'INVALID_OTP',
    message: 'That code is wrong or has expired.',
} as const;

const REJECTED_CODE_REASONS: ReadonlySet<string> = new Set([
    'OTP_EXPIRED',
    REJECTED_CODE.code,
    'TOO_MANY_ATTEMPTS',
]);

const LINK_OF_PATH: ReadonlyMap<string, CodeEmailLink> = new Map([
    ['/magic-link/verify', EmailLink.SignIn],
    ['/verify-email', EmailLink.Verification],
]);

const codeRequestSchema = z.object({ email: z.string() });
const linkRequestSchema = z.looseObject({ token: z.string() });

export function emailCodeSecurity(
    secret: string,
    consume: typeof isWithinRateLimit,
) {
    const plugin = emailCodePlugin(secret);
    return {
        disabledPaths: disabledEmailCodePaths(plugin),
        guard: emailCodeGuard(consume),
        plugin,
    } satisfies {
        disabledPaths: BetterAuthOptions['disabledPaths'];
        guard: BetterAuthPlugin;
        plugin: BetterAuthPlugin;
    };
}

function disabledEmailCodePaths(
    plugin: ReturnType<typeof emailCodePlugin>,
): string[] {
    return Object.values<{ path?: string }>(plugin.endpoints).flatMap(
        ({ path }) =>
            path === undefined || EMAIL_CODE_PATHS.has(path) ? [] : [path],
    );
}

function emailCodeGuard(consume: typeof isWithinRateLimit) {
    return {
        hooks: {
            after: [
                {
                    handler: createAuthMiddleware(async (context) => {
                        const email = context.context.newSession?.user.email;
                        if (email === undefined) return;
                        const store = context.context.internalAdapter;
                        await retireSignInLinks(store, email);
                        if (EMAIL_CODE_PATHS.has(context.path)) {
                            await retireCodes(store, email);
                        }
                    }),
                    matcher: ({ path = '' }) =>
                        EMAIL_CODE_PATHS.has(path) || LINK_OF_PATH.has(path),
                },
                {
                    handler: createAuthMiddleware((context) => {
                        const { returned } = context.context;
                        return Promise.resolve(
                            context.request !== undefined &&
                                isAPIError(returned) &&
                                REJECTED_CODE_REASONS.has(
                                    returned.body?.code ?? '',
                                )
                                ? Response.json(REJECTED_CODE, { status: 400 })
                                : undefined,
                        );
                    }),
                    matcher: (context) => context.path === EmailCodePath.Verify,
                },
            ],
            before: [
                {
                    handler: createAuthMiddleware(async (context) => {
                        const link = LINK_OF_PATH.get(context.path);
                        const query = linkRequestSchema.safeParse(
                            context.query,
                        );
                        if (link === undefined || !query.success) return;
                        const isReplaced = await isReplacedLink(
                            context.context.internalAdapter,
                            link,
                            query.data.token,
                        );
                        if (!isReplaced) return;
                        return {
                            context: { query: { ...query.data, token: '' } },
                        };
                    }),
                    matcher: ({ path = '' }) => LINK_OF_PATH.has(path),
                },
                {
                    handler: createAuthMiddleware(async (context) => {
                        if (
                            !context.request ||
                            !context.context.rateLimit.enabled
                        )
                            return;
                        const body = codeRequestSchema.safeParse(context.body);
                        if (!body.success) return;
                        const key = createHash('sha256')
                            .update(body.data.email.toLowerCase())
                            .digest('hex');
                        const isAllowed = await retryOnPoolConnectionTimeout(
                            () =>
                                consume({
                                    bucket: 'auth-email-code',
                                    key,
                                    max: ADDRESS_ATTEMPTS,
                                    windowMs: ADDRESS_WINDOW_SECONDS * 1000,
                                }),
                        );
                        if (isAllowed) return;
                        throw new APIError(
                            'TOO_MANY_REQUESTS',
                            {
                                code: AuthErrorCode.TooManyCodes,
                                message:
                                    'Too many codes tried. Use the link in the email.',
                            },
                            { 'Retry-After': String(ADDRESS_WINDOW_SECONDS) },
                        );
                    }),
                    matcher: (context) =>
                        EMAIL_CODE_PATHS.has(context.path ?? ''),
                },
            ],
        },
        id: 'email-code-guard',
    } satisfies BetterAuthPlugin;
}

function emailCodePlugin(secret: string) {
    return emailOTP({
        allowedAttempts: EMAIL_CODE_ATTEMPTS,
        expiresIn: EMAIL_CODE_LIFETIME_SECONDS,
        otpLength: EMAIL_CODE_LENGTH,
        rateLimit: { max: 5, window: 60 },
        sendVerificationOTP: () =>
            Promise.reject(
                new Error('Codes are only sent together with an email link'),
            ),
        storeOTP: {
            hash: (code) =>
                Promise.resolve(
                    createHmac('sha256', secret).update(code).digest('hex'),
                ),
        },
    });
}
