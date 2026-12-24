import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { admin, magicLink } from 'better-auth/plugins';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { after, connection } from 'next/server';
import { cache } from 'react';

import { developmentHosts } from '~/developmentHosts';
import { environment } from '~/environment';
import { authAccountOptions } from '~/lib/auth/accountOptions';
import { authAuditHooks } from '~/lib/auth/AuditTrail';
import { authLogger } from '~/lib/auth/authLogger';
import { authBackgroundTasks } from '~/lib/auth/backgroundTasks';
import { authBaseUrl } from '~/lib/auth/baseUrl';
import { authCookiePrefix } from '~/lib/auth/cookiePrefix';
import { authEmailAndPasswordOptions } from '~/lib/auth/emailAndPasswordOptions';
import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';
import { mailText } from '~/lib/auth/mailText';
import { adminPluginOptions } from '~/lib/auth/permissions';
import {
    authIpAddressOptions,
    authRateLimitOptions,
    sessionRateLimit,
} from '~/lib/auth/rateLimitOptions';
import { enforceRoleHierarchy } from '~/lib/auth/RoleHierarchy';
import { ROLE, ROOT_EMAIL } from '~/lib/auth/roles';
import { withSessionReadRetry } from '~/lib/auth/sessionRead';
import { retireReplacedSession } from '~/lib/auth/sessionReplacement';
import { authUserOptions } from '~/lib/auth/userOptions';
import {
    AccountDeletionEmail,
    EmailChangeConfirmationEmail,
    EmailVerificationEmail,
    MagicLinkEmail,
    mailer,
    PasswordResetEmail,
    SignUpNotificationEmail,
} from '~/lib/email';
import { captureError } from '~/lib/observability/logger';
import { isWithinRateLimit } from '~/lib/observability/rate-limit';
import { getPublicSiteOrigin } from '~/lib/site/url';
import { db } from '~/server/db';
import { user as userTable } from '~/server/db/schemas/auth';

const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
export const SESSION_UPDATE_INTERVAL_SECONDS = 60 * 60;

const createAdapter = drizzleAdapter(db, { provider: 'pg' });

export const auth = betterAuth({
    account: authAccountOptions,
    advanced: {
        backgroundTasks: authBackgroundTasks,
        cookiePrefix: authCookiePrefix,
        ipAddress: authIpAddressOptions,
        useSecureCookies: getPublicSiteOrigin().startsWith('https://'),
    },
    baseURL: authBaseUrl(
        environment.NEXT_PUBLIC_SERVER_URL,
        environment.NODE_ENV === 'development' ? developmentHosts() : [],
    ),
    database: (options: BetterAuthOptions) =>
        withSessionReadRetry(createAdapter(options)),
    databaseHooks: {
        account: authAuditHooks.account,
        session: authAuditHooks.session,
        user: {
            ...authAuditHooks.user,
            create: {
                after: async (createdUser) => {
                    if (createdUser.email.toLowerCase() === ROOT_EMAIL) {
                        await db
                            .update(userTable)
                            .set({ role: ROLE.ROOT })
                            .where(eq(userTable.id, createdUser.id));
                    }
                    after(async () => {
                        try {
                            await mailer.send(
                                new SignUpNotificationEmail(
                                    ROOT_EMAIL,
                                    createdUser.email,
                                    createdUser.name,
                                ),
                            );
                        } catch (error: unknown) {
                            captureError(error, {
                                fields: { userId: createdUser.id },
                                tag: 'auth.signup.notify',
                            });
                        }
                    });
                },
            },
        },
    },
    emailAndPassword: authEmailAndPasswordOptions(async (to, url, request) => {
        await mailer.send(new PasswordResetEmail(mailText(request), to, url));
    }),
    emailVerification: {
        autoSignInAfterVerification: true,
        expiresIn: EMAIL_LINK_LIFETIME_SECONDS[EmailLink.Verification],
        sendOnSignUp: true,
        sendVerificationEmail: async ({ url, user }, request) => {
            await mailer.send(
                new EmailVerificationEmail(mailText(request), user.email, url),
            );
        },
    },
    hooks: { after: retireReplacedSession, before: enforceRoleHierarchy },
    logger: authLogger,
    plugins: [
        magicLink({
            expiresIn: EMAIL_LINK_LIFETIME_SECONDS[EmailLink.SignIn],
            sendMagicLink: async ({ email, url }, context) => {
                await mailer.send(
                    new MagicLinkEmail(mailText(context?.request), email, url),
                );
            },
        }),
        admin(adminPluginOptions),
        sessionRateLimit(isWithinRateLimit),
        nextCookies(),
    ],
    rateLimit: authRateLimitOptions(environment.NODE_ENV === 'production'),
    secret: environment.AUTH_SECRET,
    session: {
        cookieCache: { enabled: false },
        expiresIn: SESSION_TTL_SECONDS,
        updateAge: SESSION_UPDATE_INTERVAL_SECONDS,
    },
    socialProviders: {
        ...(environment.AUTH_GOOGLE_ID &&
            environment.AUTH_GOOGLE_SECRET && {
                google: {
                    clientId: environment.AUTH_GOOGLE_ID,
                    clientSecret: environment.AUTH_GOOGLE_SECRET,
                },
            }),
        ...(environment.AUTH_GITHUB_ID &&
            environment.AUTH_GITHUB_SECRET && {
                github: {
                    clientId: environment.AUTH_GITHUB_ID,
                    clientSecret: environment.AUTH_GITHUB_SECRET,
                },
            }),
    },
    trustedOrigins: [getPublicSiteOrigin()],
    user: authUserOptions({
        confirmAccountDeletion: async (to, url, request) => {
            await mailer.send(
                new AccountDeletionEmail(mailText(request), to, url),
            );
        },
        confirmEmailChange: async (to, newEmail, url, request) => {
            await mailer.send(
                new EmailChangeConfirmationEmail(
                    mailText(request),
                    to,
                    newEmail,
                    url,
                ),
            );
        },
    }),
});

export type Session = typeof auth.$Infer.Session;

export const getServerSession = cache(async () => {
    await connection();
    return auth.api.getSession({
        headers: await headers(),
        query: { disableRefresh: true },
    });
});
