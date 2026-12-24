import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { Locale, LOCALES } from '~/lib/i18n/Locale';
import { explicitLocalePath, localizedPath } from '~/lib/i18n/localePath';
import { callbackUrlSchema } from '~/lib/schemas/auth';
import {
    isPrivatePath,
    loginRedirectFor,
    readCallbackUrl,
} from '~/lib/site/privateRoutes';
import { indexableRoutes, PRIVATE_PREFIXES, routes } from '~/lib/site/routes';
import { config, proxyRedirect } from '~/proxy';

const ORIGIN = 'https://sadra.test';

function callbackOf(redirect: string): null | string {
    const url = new URL(redirect, ORIGIN);
    expect(url.origin).toBe(ORIGIN);
    expect(url.pathname).toBe(routes.auth.login);
    return url.searchParams.get('callbackUrl');
}

describe('isPrivatePath', () => {
    it('guards the accounts area and every route below it', () => {
        expect(isPrivatePath('/profile/prop-calculator/accounts')).toBe(true);
        expect(isPrivatePath('/profile/prop-calculator/accounts/x')).toBe(true);
        expect(isPrivatePath('/profile/prop-calculator/accounts/new')).toBe(
            true,
        );
        expect(
            isPrivatePath(
                routes.propCalculator.accounts.edit(
                    '5b0c3f7e-8a51-4c4e-9f0a-3d0f1c2b4a61',
                ),
            ),
        ).toBe(true);
    });

    it('keeps the hub and the calculator tools public', () => {
        expect(isPrivatePath('/profile/prop-calculator')).toBe(false);
        expect(isPrivatePath('/profile/prop-calculator/simulator')).toBe(false);
        expect(isPrivatePath(routes.propCalculator.compare)).toBe(false);
        expect(isPrivatePath(routes.propCalculator.payoutPlanner)).toBe(false);
    });

    it('does not treat a sibling that only shares the prefix text as private', () => {
        expect(isPrivatePath('/profile/prop-calculator/accountsx')).toBe(false);
        expect(isPrivatePath('/profilex')).toBe(false);
    });

    it('keeps profile and trade-checklist private', () => {
        expect(isPrivatePath('/profile')).toBe(true);
        expect(isPrivatePath('/profile/anything')).toBe(true);
        expect(isPrivatePath('/profile/trade-checklist')).toBe(true);
        expect(isPrivatePath('/profile/trade-checklist/journal')).toBe(true);
        expect(isPrivatePath(routes.accounting.index)).toBe(true);
        expect(isPrivatePath(routes.lifting.settings)).toBe(true);
        expect(isPrivatePath(routes.resume.index)).toBe(true);
    });

    it('leaves public pages alone', () => {
        expect(isPrivatePath('/')).toBe(false);
        expect(isPrivatePath('/contact')).toBe(false);
        expect(isPrivatePath('/login')).toBe(false);
    });

    it('lists the accounts index as a private prefix', () => {
        expect(PRIVATE_PREFIXES).toContain(
            routes.propCalculator.accounts.index,
        );
        expect(PRIVATE_PREFIXES).toContain(routes.profile.index);
    });
});

describe('loginRedirectFor', () => {
    it('keeps the search in the callbackUrl', () => {
        expect(
            callbackOf(
                loginRedirectFor(
                    '/profile/prop-calculator/accounts/new',
                    '?firm=apex&plan=x',
                ),
            ),
        ).toBe('/profile/prop-calculator/accounts/new?firm=apex&plan=x');
    });

    it('uses the bare path when there is no search', () => {
        expect(
            callbackOf(loginRedirectFor('/profile/prop-calculator/accounts')),
        ).toBe('/profile/prop-calculator/accounts');
        expect(
            callbackOf(
                loginRedirectFor('/profile/prop-calculator/accounts', ''),
            ),
        ).toBe('/profile/prop-calculator/accounts');
    });

    it('accepts a search without its leading question mark', () => {
        expect(
            callbackOf(
                loginRedirectFor(
                    '/profile/prop-calculator/accounts/new',
                    'a=1',
                ),
            ),
        ).toBe('/profile/prop-calculator/accounts/new?a=1');
    });

    it('drops a search that would make the callbackUrl unsafe and keeps the path', () => {
        expect(
            callbackOf(
                loginRedirectFor(
                    '/profile/prop-calculator/accounts',
                    String.raw`?next=\evil.com`,
                ),
            ),
        ).toBe('/profile/prop-calculator/accounts');
    });

    it('drops an oversized search and keeps the path', () => {
        const oversized = `?q=${'a'.repeat(600)}`;
        expect(
            callbackOf(
                loginRedirectFor(
                    '/profile/prop-calculator/accounts',
                    oversized,
                ),
            ),
        ).toBe('/profile/prop-calculator/accounts');
    });

    it('omits the callbackUrl when even the path is not a safe same-origin path', () => {
        expect(callbackOf(loginRedirectFor('//evil.com/x', '?a=1'))).toBeNull();
        expect(callbackOf(loginRedirectFor(String.raw`/\evil.com`))).toBeNull();
    });

    it('only ever emits a callbackUrl that the schema accepts', () => {
        const cases: readonly [string, string][] = [
            ['/profile/prop-calculator/accounts/new', '?firm=apex&plan=x'],
            ['/profile', '?tab=trading'],
            ['/profile/trade-checklist/journal', ''],
            ['/profile/prop-calculator/accounts', '?x=%0A'],
        ];
        for (const [pathname, search] of cases) {
            const callback = callbackOf(loginRedirectFor(pathname, search));
            expect(callback).not.toBeNull();
            expect(callbackUrlSchema.safeParse(callback).success).toBe(true);
        }
    });
});

describe('the proxy module graph', () => {
    it('loads the callbackUrl check without the zxcvbn password dictionary', async () => {
        vi.resetModules();
        vi.doMock('zxcvbn', () => {
            throw new Error('zxcvbn was loaded by the proxy module graph');
        });
        try {
            const privateRoutes = await import('~/lib/site/privateRoutes');
            expect(
                callbackOf(
                    privateRoutes.loginRedirectFor(
                        routes.propCalculator.accounts.index,
                    ),
                ),
            ).toBe(routes.propCalculator.accounts.index);
        } finally {
            vi.doUnmock('zxcvbn');
            vi.resetModules();
        }
    });
});

function callbackQuery(callbackUrl: null | string): URLSearchParams {
    return new URLSearchParams(callbackUrl === null ? {} : { callbackUrl });
}

describe('readCallbackUrl', () => {
    const AUTH_READERS: readonly string[] = [
        '_components/OAuthButtons.tsx',
        '_components/leaveSignedIn.ts',
        '_components/useSendEmailLink.ts',
        'signup/SignupForm.tsx',
    ];

    it('returns a safe same-origin callbackUrl as it is', () => {
        const safe = '/profile/prop-calculator/accounts/new?firm=apex';
        expect(readCallbackUrl(callbackQuery(safe))).toBe(safe);
    });

    it('falls back to the home route for a missing or unsafe callbackUrl', () => {
        for (const unsafe of [
            null,
            '',
            '//evil.com',
            String.raw`/\evil.com`,
            'https://evil.com',
            'javascript:alert(1)',
            '/accounts\r\nLocation: https://evil.com',
            `/${'a'.repeat(600)}`,
        ]) {
            expect(readCallbackUrl(callbackQuery(unsafe)), String(unsafe)).toBe(
                routes.home,
            );
        }
    });

    it('is the one callbackUrl reader of every auth path', () => {
        for (const file of AUTH_READERS) {
            const source = readFileSync(
                path.join(
                    process.cwd(),
                    'src',
                    'app',
                    '[locale]',
                    '(auth)',
                    file,
                ),
                'utf8',
            );
            expect(source, file).toMatch(/currentCallbackUrl\(\)/);
            expect(source, file).not.toMatch(/callbackUrlSchema/);
            expect(source, file).not.toMatch(/get\('callbackUrl'\)/);
            expect(source, file).not.toMatch(/useSearchParams/);
        }
    });
});

function isProxied(pathname: string): boolean {
    return unstable_doesMiddlewareMatch({
        config,
        nextConfig: {},
        url: pathname,
    });
}

describe('the proxy matcher', () => {
    it('is written as plain strings, the only form the build can read', () => {
        const source = readFileSync(
            path.join(process.cwd(), 'src', 'proxy.ts'),
            'utf8',
        );
        const matcher = /matcher: \[([^`]*?)\n {4}\],/u.exec(source)?.[1] ?? '';
        const entries = matcher.trim().split('\n');
        expect(entries).toHaveLength(config.matcher.length);
        for (const entry of entries) expect(entry).toMatch(/^\s*'.*',$/u);
    });

    it('covers every protected prefix and its descendants in every locale, dots included', () => {
        for (const locale of LOCALES) {
            for (const prefix of PRIVATE_PREFIXES) {
                for (const pathname of [prefix, `${prefix}/a/b.c`]) {
                    expect(isProxied(pathname), pathname).toBe(true);
                    expect(isProxied(`/${locale}${pathname}`)).toBe(true);
                }
            }
        }
    });

    it('localises every indexable page', () => {
        for (const route of indexableRoutes) {
            expect(isProxied(route), route).toBe(true);
        }
    });

    it('leaves files, APIs and image routes outside the locale segment', () => {
        for (const pathname of [
            '/api/health',
            '/_next/static/chunk.js',
            '/monitoring',
            '/opengraph-image',
            '/twitter-image',
            '/icon',
            '/apple-icon',
            '/robots.txt',
            '/sitemap.xml',
        ]) {
            expect(isProxied(pathname), pathname).toBe(false);
        }
    });
});

describe('a localised private path', () => {
    it('goes to the login page of the same locale with an unprefixed callback', () => {
        for (const prefix of PRIVATE_PREFIXES) {
            const redirect = proxyRedirect(
                localizedPath(prefix, Locale.Dutch),
                '?a=1',
                false,
            );
            const url = new URL(redirect?.location ?? '', ORIGIN);
            expect(url.pathname).toBe(
                localizedPath(routes.auth.login, Locale.Dutch),
            );
            expect(url.searchParams.get('callbackUrl')).toBe(`${prefix}?a=1`);
        }
    });

    it('drops the default locale prefix and ignores the case of a prefix', () => {
        expect(proxyRedirect('/en/profile', '', false)?.location).toBe(
            explicitLocalePath(
                loginRedirectFor(routes.profile.index),
                Locale.English,
            ),
        );
        expect(proxyRedirect('/profile', '', false)?.location).toBe(
            loginRedirectFor(routes.profile.index),
        );
        expect(proxyRedirect('/NL/profile', '', false)?.location).toBe(
            localizedPath(loginRedirectFor(routes.profile.index), Locale.Dutch),
        );
    });

    it('passes with a session and leaves public pages alone', () => {
        expect(proxyRedirect('/nl/profile', '', true)).toBeNull();
        expect(proxyRedirect('/nl/contact', '', false)).toBeNull();
        expect(proxyRedirect('/nlx/profile', '', false)).toBeNull();
    });
});

it('keeps the original resume page as callback and leaves PDF authorization to the handler', () => {
    for (const page of [
        routes.resume.index,
        routes.resume.cvNew,
        routes.resume.cv('sample'),
    ]) {
        const redirect = proxyRedirect(page, '?tab=edit', false);
        expect(callbackOf(redirect?.location ?? '')).toBe(page + '?tab=edit');
        expect(proxyRedirect(page, '', true)).toBeNull();
    }
    expect(
        proxyRedirect(routes.resume.pdf('sample'), '?cv=abc', false),
    ).toBeNull();
});
