import { hasLocale } from 'next-intl';

import { DEFAULT_LOCALE, type Locale, LOCALES } from './Locale';

export function documentLocale(): Locale {
    const { lang } = document.documentElement;
    return hasLocale(LOCALES, lang) ? lang : DEFAULT_LOCALE;
}
