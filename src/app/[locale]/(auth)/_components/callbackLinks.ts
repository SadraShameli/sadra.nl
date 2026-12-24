import { readCallbackUrl } from '~/lib/site/privateRoutes';
import { type PathWithQuery, routes, withQuery } from '~/lib/site/routes';

export type AuthRoute = (typeof routes.auth)[keyof typeof routes.auth];

export type QueryParameters = Parameters<typeof withQuery>[1];

export function withCallbackUrl<const P extends AuthRoute>(
    path: P,
    searchParameters: Pick<URLSearchParams, 'get'>,
    parameters: QueryParameters = {},
): PathWithQuery<P> {
    const callbackUrl = readCallbackUrl(searchParameters);
    return withQuery(path, {
        ...parameters,
        callbackUrl: callbackUrl === routes.home ? undefined : callbackUrl,
    });
}

export function withCurrentCallbackUrl<const P extends AuthRoute>(
    path: P,
    parameters?: QueryParameters,
): PathWithQuery<P> {
    return withCallbackUrl(
        path,
        new URLSearchParams(window.location.search),
        parameters,
    );
}
