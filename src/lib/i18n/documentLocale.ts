import { DEFAULT_LOCALE, isLocale, type Locale } from './Locale';

export function documentLocale(): Locale {
    const { lang } = document.documentElement;
    return isLocale(lang) ? lang : DEFAULT_LOCALE;
}
