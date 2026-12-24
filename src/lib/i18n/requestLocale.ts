import 'server-only';
import { headers } from 'next/headers';

import { DEFAULT_LOCALE, isLocale, type Locale } from './Locale';
import { LOCALE_HEADER } from './localeHeader';

export function localeFromHeaders(
    requestHeaders: Pick<Headers, 'get'>,
): Locale {
    const requested = requestHeaders.get(LOCALE_HEADER);
    return isLocale(requested) ? requested : DEFAULT_LOCALE;
}

export async function requestLocale(): Promise<Locale> {
    return localeFromHeaders(await headers());
}
