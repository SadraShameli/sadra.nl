import { type ResumeLocale } from '~/lib/schemas/resume';

export interface ResumeTranslations<Version> {
    readonly id: string;
    readonly versions: readonly Version[];
}

export function groupTranslations<
    Version extends { locale: ResumeLocale; translationGroupId: string },
>(versions: readonly Version[]): ResumeTranslations<Version>[] {
    return Map.groupBy(versions, (version) => version.translationGroupId)
        .entries()
        .map(([id, members]) => ({ id, versions: members }))
        .toArray();
}

export function missingLocales(
    versions: readonly { locale: ResumeLocale }[],
    locales: readonly ResumeLocale[],
): ResumeLocale[] {
    const present = new Set(versions.map(({ locale }) => locale));
    return locales.filter((locale) => !present.has(locale));
}
