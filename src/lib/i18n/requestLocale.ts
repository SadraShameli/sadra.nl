import 'server-only';
import { hasLocale } from 'next-intl';
import { headers } from 'next/headers';

import { DEFAULT_LOCALE, type Locale, LOCALES } from './Locale';
import { LOCALE_HEADER } from './localeHeader';

export function localeFromHeaders(
    requestHeaders: Pick<Headers, 'get'>,
): Locale {
    const requested = requestHeaders.get(LOCALE_HEADER);
    return hasLocale(LOCALES, requested) ? requested : DEFAULT_LOCALE;
}

export async function requestLocale(): Promise<Locale> {
    return localeFromHeaders(await headers());
}
