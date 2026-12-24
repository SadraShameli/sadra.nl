import { DEFAULT_LOCALE, type Locale, LOCALES } from './Locale';

const DEFAULT_ALTERNATE = 'x-default';

export interface LocalizedPath {
    readonly locale: Locale | null;
    readonly pathname: string;
}

export function explicitLocalePath(pathname: string, locale: Locale): string {
    return pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
}

export function languageAlternates(
    pathname: string,
): Readonly<Record<string, string>> {
    return {
        ...Object.fromEntries(
            LOCALES.map((locale) => [locale, localizedPath(pathname, locale)]),
        ),
        [DEFAULT_ALTERNATE]: pathname,
    };
}

export function localizedPath(pathname: string, locale: Locale): string {
    return locale === DEFAULT_LOCALE
        ? pathname
        : explicitLocalePath(pathname, locale);
}

export function splitLocale(pathname: string): LocalizedPath {
    const segment = pathname.split('/', 2)[1]?.toLowerCase();
    const locale = LOCALES.find((candidate) => candidate === segment) ?? null;
    if (locale === null) return { locale, pathname };
    const rest = pathname.slice(locale.length + 1);
    return { locale, pathname: rest === '' ? '/' : rest };
}
