import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { admin, magicLink } from 'better-auth/plugins';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { after, connection } from 'next/server';
import { cache } from 'react';

import { developmentHosts } from '~/developmentHosts';
import { environment } from '~/environment';
import { nameNewAccount } from '~/lib/auth/accountName';
import {
    authAccountHooks,
    authAccountOptions,
} from '~/lib/auth/accountOptions';
import { authAuditHooks } from '~/lib/auth/AuditTrail';
import { authLogger } from '~/lib/auth/authLogger';
import { authBackgroundTasks } from '~/lib/auth/backgroundTasks';
import { authBaseUrl } from '~/lib/auth/baseUrl';
import { authCookiePrefix } from '~/lib/auth/cookiePrefix';
import { authDatabaseAdapter } from '~/lib/auth/databaseAdapter';
import { authEmailAndPasswordOptions } from '~/lib/auth/emailAndPasswordOptions';
import { emailCodeSecurity } from '~/lib/auth/emailCodeOptions';
import {
    authEmailVerificationOptions,
    authMagicLinkOptions,
} from '~/lib/auth/emailLinkOptions';
import { linkErrorRedirect } from '~/lib/auth/linkErrorRedirect';
import { type CodeEmailLink, issueMailProof } from '~/lib/auth/mailProofs';
import { mailText } from '~/lib/auth/mailText';
import { adminPluginOptions } from '~/lib/auth/permissions';
import {
    authIpAddressOptions,
    authRateLimitOptions,
    sessionRateLimit,
} from '~/lib/auth/rateLimitOptions';
import { enforceRoleHierarchy } from '~/lib/auth/RoleHierarchy';
import { ROLE, ROOT_EMAIL } from '~/lib/auth/roles';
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
import { routes } from '~/lib/site/routes';
import { getPublicSiteOrigin } from '~/lib/site/url';
import { db } from '~/server/db';
import { user as userTable } from '~/server/db/schemas/auth';

const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
export const SESSION_UPDATE_INTERVAL_SECONDS = 60 * 60;

const emailCode = emailCodeSecurity(environment.AUTH_SECRET, isWithinRateLimit);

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
    database: authDatabaseAdapter(db),
    databaseHooks: {
        account: {
            create: {
                ...authAuditHooks.account.create,
                ...authAccountHooks.create,
            },
            update: authAccountHooks.update,
        },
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
                before: nameNewAccount,
            },
        },
    },
    disabledPaths: emailCode.disabledPaths,
    emailAndPassword: authEmailAndPasswordOptions(async (to, url, request) => {
        await mailer.send(new PasswordResetEmail(mailText(request), to, url));
    }),
    emailVerification: authEmailVerificationOptions(
        issueEmailCode,
        async (to, url, signUp, request) => {
            await mailer.send(
                new EmailVerificationEmail(
                    mailText(request, url),
                    to,
                    url,
                    signUp,
                ),
            );
        },
    ),
    hooks: { after: retireReplacedSession, before: enforceRoleHierarchy },
    logger: authLogger,
    onAPIError: { errorURL: routes.auth.error },
    plugins: [
        magicLink(
            authMagicLinkOptions(
                issueEmailCode,
                async (to, url, code, request) => {
                    await mailer.send(
                        new MagicLinkEmail(mailText(request), to, url, code),
                    );
                },
            ),
        ),
        emailCode.plugin,
        emailCode.guard,
        linkErrorRedirect(),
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

function issueEmailCode(
    link: CodeEmailLink,
    email: string,
    token: string,
): Promise<string> {
    return issueMailProof(auth, link, email, token);
}

export const getServerSession = cache(async () => {
    await connection();
    return auth.api.getSession({
        headers: await headers(),
        query: { disableRefresh: true },
    });
});
