import { getSessionCookie } from 'better-auth/cookies';
import createIntlMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';

import { authCookiePrefix } from '~/lib/auth/cookiePrefix';
import { explicitLocalePath, splitLocale } from '~/lib/i18n/localePath';
import { routing } from '~/lib/i18n/routing';
import { isPrivatePath, loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

const TEMPORARY_REDIRECT_STATUS = 307;

const localize = createIntlMiddleware(routing);

export interface ProxyRedirect {
    location: string;
    status: number;
}

export default function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    if (isResumePdf(pathname)) return NextResponse.next();
    const redirect = proxyRedirect(
        pathname,
        search,
        getSessionCookie(request, { cookiePrefix: authCookiePrefix }) !== null,
    );
    return redirect === null
        ? localize(request)
        : NextResponse.redirect(
              new URL(redirect.location, request.url),
              redirect.status,
          );
}

export function proxyRedirect(
    requestedPathname: string,
    search: string,
    hasSession: boolean,
): null | ProxyRedirect {
    const { locale, pathname } = splitLocale(requestedPathname);
    return hasSession ||
        isResumePdf(requestedPathname) ||
        !isPrivatePath(pathname)
        ? null
        : temporaryRedirect(
              locale === null
                  ? loginRedirectFor(pathname, search)
                  : explicitLocalePath(
                        loginRedirectFor(pathname, search),
                        locale,
                    ),
          );
}

export const config = {
    matcher: [
        '/((?!api/|_next/|_vercel/|monitoring|apple-icon|icon|opengraph-image|twitter-image|.*[.].*).*)',
        '/:locale(en|nl)?/accounting/:path*',
        '/:locale(en|nl)?/lifting/:path*',
        '/:locale(en|nl)?/profile/:path*',
        '/:locale(en|nl)?/trade-checklist/:path*',
        '/:locale(en|nl)?/prop-calculator/accounts/:path*',
        '/:locale(en|nl)?/resume/:path*',
    ],
};

function isResumePdf(pathname: string): boolean {
    const name = pathname.split('/', 3)[2];
    return name !== undefined && pathname === routes.resume.pdf(name);
}

function temporaryRedirect(location: string): ProxyRedirect {
    return { location, status: TEMPORARY_REDIRECT_STATUS };
}
