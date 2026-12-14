import { getSessionCookie } from 'better-auth/cookies';
import { type NextRequest, NextResponse } from 'next/server';

import { authCookiePrefix } from '~/lib/auth/cookiePrefix';
import { isPrivatePath, loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

const TEMPORARY_REDIRECT_STATUS = 307;

export interface ProxyRedirect {
    location: string;
    status: number;
}

export default function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const redirect = proxyRedirect(
        pathname,
        search,
        getSessionCookie(request, { cookiePrefix: authCookiePrefix }) !== null,
    );
    return redirect === null
        ? NextResponse.next()
        : NextResponse.redirect(
              new URL(redirect.location, request.url),
              redirect.status,
          );
}

export function proxyRedirect(
    pathname: string,
    search: string,
    hasSession: boolean,
): null | ProxyRedirect {
    const name = pathname.split('/', 3)[2];
    const isResumePdf =
        name !== undefined && pathname === routes.resume.pdf(name);
    return hasSession || isResumePdf || !isPrivatePath(pathname)
        ? null
        : temporaryRedirect(loginRedirectFor(pathname, search));
}

export const config = {
    matcher: [
        '/accounting/:path*',
        '/lifting/:path*',
        '/profile/:path*',
        '/trade-checklist/:path*',
        '/prop-calculator/accounts/:path*',
        '/resume/:path*',
    ],
};

function temporaryRedirect(location: string): ProxyRedirect {
    return { location, status: TEMPORARY_REDIRECT_STATUS };
}
