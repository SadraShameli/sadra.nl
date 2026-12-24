import type { BetterAuthPlugin } from 'better-auth';

import { createAuthMiddleware, isAPIError } from 'better-auth/api';
import { z } from 'zod';

import { isEmailChangeToken } from '~/lib/auth/emailChangeToken';
import { EmailLink } from '~/lib/auth/EmailLink';
import { splitCallbackUrl } from '~/lib/auth/localizedCallback';
import { explicitLocalePath } from '~/lib/i18n/localePath';
import { routes, withQuery } from '~/lib/site/routes';

enum EmailLinkPath {
    AccountDeletion = '/delete-user/callback',
    Verification = '/verify-email',
}

const REDIRECTED_PATHS: ReadonlySet<string> = new Set([
    EmailLinkPath.AccountDeletion,
    EmailLinkPath.Verification,
]);

const URL_BASE = 'https://redirect.invalid';

const linkQuerySchema = z.object({
    callbackURL: z.string().optional(),
    token: z.string(),
});

type LinkQuery = z.infer<typeof linkQuerySchema>;

export function linkErrorRedirect() {
    return {
        hooks: {
            after: [
                {
                    handler: createAuthMiddleware((context) => {
                        const location = context.request
                            ? failureLocation(
                                  context.path,
                                  context.query,
                                  context.context.returned,
                              )
                            : null;
                        if (location !== null) {
                            context.setHeader('location', location);
                        }
                        return Promise.resolve(
                            location === null
                                ? undefined
                                : new Response(null, { status: 302 }),
                        );
                    }),
                    matcher: (context) =>
                        REDIRECTED_PATHS.has(context.path ?? ''),
                },
            ],
        },
        id: 'link-error-redirect',
    } satisfies BetterAuthPlugin;
}

function failureCode(
    returned: unknown,
    callbackURL: string | undefined,
): null | string {
    if (!isAPIError(returned)) return null;
    if (returned.status !== 'FOUND') return returned.body?.code ?? null;
    const location = new Headers(returned.headers).get('location');
    if (location === null || location === callbackURL) return null;
    return (
        new URL(location, URL_BASE).searchParams.getAll('error').at(-1) ?? null
    );
}

function failureLocation(
    path: string | undefined,
    rawQuery: unknown,
    returned: unknown,
): null | string {
    const query = linkQuerySchema.safeParse(rawQuery);
    if (!query.success) return null;
    const { callbackURL } = query.data;
    const error = failureCode(returned, callbackURL);
    if (error === null) return null;
    const { callbackUrl, locale } = splitCallbackUrl(callbackURL);
    return withQuery(
        locale === null
            ? routes.auth.error
            : explicitLocalePath(routes.auth.error, locale),
        { callbackUrl, error, link: linkKind(path, query.data) },
    );
}

function linkKind(path: string | undefined, { token }: LinkQuery): EmailLink {
    if (path === EmailLinkPath.AccountDeletion) {
        return EmailLink.AccountDeletion;
    }
    return isEmailChangeToken(token)
        ? EmailLink.EmailChange
        : EmailLink.Verification;
}
