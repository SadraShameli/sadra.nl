import type { BetterAuthOptions, BetterAuthPlugin } from 'better-auth';

import { APIError, createAuthMiddleware, getIP } from 'better-auth/api';

import type { isWithinRateLimit } from '~/lib/observability/rate-limit';

const SESSION_PATH = '/get-session';
const SESSION_WINDOW_SECONDS = 60;

export function sessionRateLimit(consume: typeof isWithinRateLimit) {
    return {
        hooks: {
            before: [
                {
                    handler: createAuthMiddleware(async (context) => {
                        if (
                            !context.request ||
                            !context.context.rateLimit.enabled
                        )
                            return;
                        const key =
                            getIP(context.request, context.context.options) ??
                            'no-trusted-ip';
                        if (
                            !(await consume({
                                bucket: 'auth-session',
                                key,
                                max: 120,
                                windowMs: SESSION_WINDOW_SECONDS * 1000,
                            }))
                        ) {
                            throw new APIError(
                                'TOO_MANY_REQUESTS',
                                { message: 'Too many session requests.' },
                                {
                                    'Retry-After': String(
                                        SESSION_WINDOW_SECONDS,
                                    ),
                                },
                            );
                        }
                    }),
                    matcher: (context) => context.path === SESSION_PATH,
                },
            ],
        },
        id: 'session-rate-limit',
    } satisfies BetterAuthPlugin;
}

const RATE_LIMIT_WINDOW_SECONDS = 15 * 60;
const RATE_LIMIT_MAX_REQUESTS = 30;

export function authRateLimitOptions(isEnabled: boolean) {
    return {
        customRules: { [SESSION_PATH]: false as const },
        enabled: isEnabled,
        max: RATE_LIMIT_MAX_REQUESTS,
        storage: 'database',
        window: RATE_LIMIT_WINDOW_SECONDS,
    } satisfies BetterAuthOptions['rateLimit'];
}

export const authIpAddressOptions = {
    ipAddressHeaders: ['x-real-ip', 'x-forwarded-for'],
} satisfies NonNullable<
    NonNullable<BetterAuthOptions['advanced']>['ipAddress']
>;
