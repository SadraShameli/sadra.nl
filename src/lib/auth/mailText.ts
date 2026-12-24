import { parseCookies } from 'better-auth/cookies';

import { DEFAULT_LOCALE, isLocale, type Locale } from '~/lib/i18n/Locale';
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

function browserLocale(headers: Headers): Locale {
    const languages = (headers.get('accept-language') ?? '')
        .split(',')
        .map((entry) => {
            const [tag = '', quality] = entry.split(';q=', 2);
            return {
                language: tag.trim().split('-', 1)[0]?.toLowerCase(),
                weight: quality === undefined ? 1 : Number(quality),
            };
        })
        .toSorted((a, b) => b.weight - a.weight);
    for (const { language } of languages) {
        if (isLocale(language)) return language;
    }
    return DEFAULT_LOCALE;
}

function mailLocale(headers: Headers): Locale {
    if (headers.has(LOCALE_HEADER)) return localeFromHeaders(headers);
    const chosen = parseCookies(headers.get('cookie') ?? '').get(LOCALE_COOKIE);
    return isLocale(chosen) ? chosen : browserLocale(headers);
}
