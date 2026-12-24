import { type Locale } from '~/lib/i18n/Locale';

export interface ResumeTranslations<Version> {
    readonly id: string;
    readonly versions: readonly Version[];
}

export function groupTranslations<
    Version extends { locale: Locale; translationGroupId: string },
>(versions: readonly Version[]): ResumeTranslations<Version>[] {
    return Map.groupBy(versions, (version) => version.translationGroupId)
        .entries()
        .map(([id, members]) => ({ id, versions: members }))
        .toArray();
}

export function missingLocales(
    versions: readonly { locale: Locale }[],
    locales: readonly Locale[],
): Locale[] {
    const present = new Set(versions.map(({ locale }) => locale));
    return locales.filter((locale) => !present.has(locale));
}
