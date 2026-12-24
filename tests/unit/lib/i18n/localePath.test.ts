import { describe, expect, it } from 'vitest';

import { languageSwitchUrl } from '~/lib/i18n/languageSwitchUrl';
import { Locale } from '~/lib/i18n/Locale';
import {
    explicitLocalePath,
    languageAlternates,
    localizedPath,
    splitLocale,
} from '~/lib/i18n/localePath';

describe('localizedPath', () => {
    it.each([
        ['/', Locale.English, '/'],
        ['/contact', Locale.English, '/contact'],
        ['/', Locale.Dutch, '/nl'],
        ['/contact', Locale.Dutch, '/nl/contact'],
    ])('puts %s in %s at %s', (pathname, locale, expected) => {
        expect(localizedPath(pathname, locale)).toBe(expected);
    });
});

describe('explicitLocalePath', () => {
    it.each([
        ['/', Locale.English, '/en'],
        ['/login?a=1', Locale.English, '/en/login?a=1'],
        ['/login', Locale.Dutch, '/nl/login'],
    ])('names the language of %s in %s', (pathname, locale, expected) => {
        expect(explicitLocalePath(pathname, locale)).toBe(expected);
    });
});

describe('splitLocale', () => {
    it.each([
        ['/', null, '/'],
        ['/contact', null, '/contact'],
        ['/nl', Locale.Dutch, '/'],
        ['/nl/', Locale.Dutch, '/'],
        ['/nl/contact', Locale.Dutch, '/contact'],
        ['/NL/contact', Locale.Dutch, '/contact'],
        ['/en/legal/terms', Locale.English, '/legal/terms'],
        ['/nleague', null, '/nleague'],
        ['/contact/nl', null, '/contact/nl'],
    ])('reads %s as locale %s at %s', (requested, locale, pathname) => {
        expect(splitLocale(requested)).toEqual({ locale, pathname });
    });

    it.each(['/', '/contact', '/profile/prop-calculator/accounts'])(
        'finds %s again in its Dutch path',
        (pathname) => {
            expect(splitLocale(localizedPath(pathname, Locale.Dutch))).toEqual({
                locale: Locale.Dutch,
                pathname,
            });
        },
    );
});

describe('languageAlternates', () => {
    it('names every language and falls back to the English page', () => {
        expect(languageAlternates('/contact')).toEqual({
            en: '/contact',
            nl: '/nl/contact',
            'x-default': '/contact',
        });
    });

    it('covers the home page', () => {
        expect(languageAlternates('/')).toEqual({
            en: '/',
            nl: '/nl',
            'x-default': '/',
        });
    });
});

describe('languageSwitchUrl', () => {
    const page = { hash: '#fees', pathname: '/contact', search: '?a=1' };

    it('keeps the page, the query and the hash', () => {
        expect(languageSwitchUrl(page, Locale.Dutch)).toBe(
            '/nl/contact?a=1#fees',
        );
    });

    it('replaces the language already in the path', () => {
        expect(
            languageSwitchUrl(
                { ...page, pathname: '/nl/contact' },
                Locale.English,
            ),
        ).toBe('/en/contact?a=1#fees');
    });

    it('points at the bare language on the home page', () => {
        const home = { hash: '', search: '' };
        expect(
            languageSwitchUrl({ ...home, pathname: '/' }, Locale.Dutch),
        ).toBe('/nl');
        expect(
            languageSwitchUrl({ ...home, pathname: '/nl' }, Locale.English),
        ).toBe('/en');
    });
});
