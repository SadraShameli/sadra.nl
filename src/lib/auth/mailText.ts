import { parseCookies } from 'better-auth/cookies';
import { hasLocale } from 'next-intl';

import { LOCALES } from '~/lib/i18n/Locale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import { textIn } from '~/lib/i18n/textIn';
import { type TextContext } from '~/lib/i18n/Translator';

const LOCALE_COOKIE = 'NEXT_LOCALE';

export function mailText(
    request: Pick<Request, 'headers'> | undefined,
): TextContext<'email'> {
    return textIn(mailLocale(request?.headers ?? new Headers()), 'email');
}

function mailLocale(headers: Headers) {
    const chosen = parseCookies(headers.get('cookie') ?? '').get(LOCALE_COOKIE);
    return !headers.has(LOCALE_HEADER) && hasLocale(LOCALES, chosen)
        ? chosen
        : localeFromHeaders(headers);
}
