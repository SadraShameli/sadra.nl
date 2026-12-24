import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import { routing } from '~/lib/i18n/routing';

describe('localeFromHeaders', () => {
    it('reads the header next-intl puts on a proxied request', () => {
        const response = createIntlMiddleware(routing)(
            new NextRequest('https://sadra.test/nl/profile'),
        );
        expect(
            response.headers.get(`x-middleware-request-${LOCALE_HEADER}`),
        ).toBe(Locale.Dutch);
    });

    it('falls back to English for a missing or unknown locale', () => {
        expect(localeFromHeaders(new Headers())).toBe(Locale.English);
        expect(localeFromHeaders(new Headers({ [LOCALE_HEADER]: 'xx' }))).toBe(
            Locale.English,
        );
        expect(localeFromHeaders(new Headers({ [LOCALE_HEADER]: 'nl' }))).toBe(
            Locale.Dutch,
        );
    });
});
