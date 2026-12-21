import ISO6391, { type LanguageCode } from 'iso-639-1';
import { type ReactElement } from 'react';
import {
    createFormatter,
    createTranslator,
    type DateTimeFormatOptions,
} from 'use-intl/core';

import {
    type CvLanguageLevel,
    type CvMonth,
    cvMonthDate,
    type CvPeriod,
    ResumeLocale,
} from '~/lib/schemas/resume';

import { englishResumeMessages, type ResumeMessages } from './messages/en';
import { dutchResumeMessages } from './messages/nl';
import { ResumePdfKind } from './ResumePdfKind';

const RESUME_MESSAGES: Record<ResumeLocale, ResumeMessages> = {
    [ResumeLocale.Dutch]: dutchResumeMessages,
    [ResumeLocale.English]: englishResumeMessages,
};

const TIME_ZONE = 'UTC';
const MONTH_NAME_YEAR = 2000;
const LIST_FORMAT: Intl.ListFormatOptions = { style: 'short', type: 'unit' };
const LANGUAGE_NAME_FORMAT: Intl.DisplayNamesOptions = { type: 'language' };
const MONTH_NAME_FORMAT: DateTimeFormatOptions = { month: 'long' };
const MONTH_YEAR_FORMAT: DateTimeFormatOptions = {
    month: 'short',
    year: 'numeric',
};

export enum CvDefaultSection {
    Education = 'education',
    Experience = 'experience',
    Languages = 'languages',
    Projects = 'projects',
    Skills = 'skills',
}

export type CvLanguageOption = NamedCode<LanguageCode>;

export interface NamedCode<TCode extends string> {
    readonly code: TCode;
    readonly name: string;
}

interface LanguageNameClaim {
    readonly name: string;
    readonly taken: Set<string>;
}

interface LocaleLanguageNames {
    readonly displayNames: Intl.DisplayNames;
    readonly taken: Set<string>;
}

function claimLanguageName(
    { displayNames, taken }: LocaleLanguageNames,
    code: LanguageCode,
): LanguageNameClaim | undefined {
    const name = displayNames.of(code);
    return name === undefined || taken.has(name) ? undefined : { name, taken };
}

function distinctlyNamedLanguageCodes(): LanguageCode[] {
    const locales: LocaleLanguageNames[] = Object.values(ResumeLocale).map(
        (locale) => ({
            displayNames: new Intl.DisplayNames([locale], {
                ...LANGUAGE_NAME_FORMAT,
                fallback: 'none',
            }),
            taken: new Set<string>(),
        }),
    );
    return ISO6391.getAllCodes().filter((code) => {
        const claims = locales.map((locale) => claimLanguageName(locale, code));
        if (
            !claims.every(
                (claim): claim is LanguageNameClaim => claim !== undefined,
            )
        ) {
            return false;
        }
        for (const { name, taken } of claims) taken.add(name);
        return true;
    });
}

export const CV_LANGUAGE_CODES: readonly LanguageCode[] =
    distinctlyNamedLanguageCodes();

export class ResumeFormat {
    private readonly collator: Intl.Collator;
    private readonly format: ReturnType<typeof createFormatter>;
    private readonly translate: ReturnType<
        typeof createTranslator<ResumeMessages>
    >;

    constructor(readonly locale: ResumeLocale) {
        this.collator = new Intl.Collator(locale);
        this.format = createFormatter({ locale, timeZone: TIME_ZONE });
        this.translate = createTranslator({
            locale,
            messages: RESUME_MESSAGES[locale],
        });
    }

    private sortedByName<TCode extends LanguageCode | ResumeLocale>(
        codes: readonly TCode[],
    ): NamedCode<TCode>[] {
        return codes
            .map((code) => ({ code, name: this.languageName(code) }))
            .toSorted((first, second) =>
                this.collator.compare(first.name, second.name),
            );
    }

    clientsLabel(): string {
        return this.translate('cv.clients');
    }

    cvLocation(city: string): string {
        return this.translate('cv.location', { city });
    }

    coverLetterTitle(): string {
        return this.translate('coverLetter.title');
    }

    defaultSectionTitle(section: CvDefaultSection): string {
        return this.translate(`cv.sections.${section}`);
    }

    documentLabel(kind: ResumePdfKind): string {
        return this.translate(`documents.${kind}`);
    }

    documentTitle(author: string, kind: ResumePdfKind): string {
        return this.translate('pdf.documentTitle', {
            author,
            document: this.documentLabel(kind),
        });
    }

    fileTitle(author: string, kind: ResumePdfKind, title: string): string {
        if (kind === ResumePdfKind.Cv) {
            return `${author} - CV - ${title} (${this.locale.toUpperCase()})`;
        }
        return this.translate('pdf.fileTitle', {
            documentTitle: this.documentTitle(author, kind),
            title,
        });
    }

    languageLevel(level: CvLanguageLevel): string {
        return this.translate(`cv.languageLevels.${level}`);
    }

    languageName(code: LanguageCode | ResumeLocale): string {
        return this.format.displayName(code, LANGUAGE_NAME_FORMAT);
    }

    languageOptions(): CvLanguageOption[] {
        return this.sortedByName(CV_LANGUAGE_CODES);
    }

    linkList(links: readonly ReactElement[]): Iterable<ReactElement> {
        return this.format.list(links, LIST_FORMAT);
    }

    list(items: readonly string[]): string {
        return this.format.list(items, LIST_FORMAT);
    }

    localeOptions(): NamedCode<ResumeLocale>[] {
        return this.sortedByName(Object.values(ResumeLocale));
    }

    month(month: CvMonth): string {
        return this.format.dateTime(cvMonthDate(month), MONTH_YEAR_FORMAT);
    }

    monthName(month: number): string {
        return this.format.dateTime(
            cvMonthDate({ month, year: MONTH_NAME_YEAR }),
            MONTH_NAME_FORMAT,
        );
    }

    period({ end, start }: CvPeriod): string {
        return this.translate('cv.period', {
            end: end === null ? this.translate('cv.present') : this.month(end),
            start: this.month(start),
        });
    }

    skillsLabel(): string {
        return this.translate('cv.skills');
    }
}
