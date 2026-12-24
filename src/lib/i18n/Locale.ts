export enum Locale {
    Dutch = 'nl',
    English = 'en',
}

export const DEFAULT_LOCALE = Locale.English;

export const LOCALES: readonly Locale[] = [Locale.English, Locale.Dutch];

export function isLocale(value: unknown): value is Locale {
    return LOCALES.some((locale) => locale === value);
}
