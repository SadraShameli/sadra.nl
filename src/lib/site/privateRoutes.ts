import { catch as withFallback } from 'zod';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import {
    type PathWithQuery,
    PRIVATE_PREFIXES,
    PUBLIC_PREFIXES,
    routes,
    sameOriginRouteSchema,
    withQuery,
} from '~/lib/site/routes';

const CALLBACK_URL_MAX_LENGTH = 512;

export const callbackUrlSchema = sameOriginRouteSchema.refine(
    (route) => route.length <= CALLBACK_URL_MAX_LENGTH,
    'Callback URL is too long',
);

export function currentCallbackUrl(): AppRoute {
    return readCallbackUrl(new URLSearchParams(window.location.search));
}

export function isPrivatePath(pathname: string): boolean {
    return (
        longestPrefixOf(pathname, PRIVATE_PREFIXES) >
        longestPrefixOf(pathname, PUBLIC_PREFIXES)
    );
}

export function loginRedirectFor(
    pathname: string,
    search = '',
): PathWithQuery<typeof routes.auth.login> {
    const query = search.startsWith('?') ? search.slice(1) : search;
    const candidates =
        query === '' ? [pathname] : [`${pathname}?${query}`, pathname];
    const callbackUrl = candidates.find(
        (candidate) => callbackUrlSchema.safeParse(candidate).success,
    );
    return withQuery(routes.auth.login, { callbackUrl });
}

export function readCallbackUrl(
    searchParameters: Pick<URLSearchParams, 'get'>,
): AppRoute {
    return withFallback(callbackUrlSchema, routes.home).parse(
        searchParameters.get('callbackUrl'),
    );
}

function longestPrefixOf(
    pathname: string,
    prefixes: readonly string[],
): number {
    return Math.max(
        0,
        ...prefixes
            .filter(
                (prefix) =>
                    pathname === prefix || pathname.startsWith(`${prefix}/`),
            )
            .map((prefix) => prefix.length),
    );
}
