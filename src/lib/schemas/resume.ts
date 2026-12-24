import ISO6391, { type LanguageCode } from 'iso-639-1';
import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import { Locale } from '~/lib/i18n/Locale';
import { isRichTextBlank, richTextWithin } from '~/lib/schemas/richText';

export const RESUME_TITLE_MAX = 120;
const SHORT_TEXT_MAX = 160;
const URL_MAX = 300;
const COVER_LETTER_BODY_MAX = 10_000;
const CV_SUMMARY_MAX = 1500;
const CV_HIGHLIGHT_MAX = 600;
const CV_ENTRIES_MAX = 20;
const CV_LIST_MAX = 30;
export const CV_SECTIONS_MAX = 20;
const CV_YEAR_MIN = 1950;
const CV_YEAR_MAX = 2100;
const MONTHS_PER_YEAR = 12;

const requiredText = (message: string, max = SHORT_TEXT_MAX) =>
    z.string().trim().min(1, message).max(max);
const optionalText = (max = SHORT_TEXT_MAX) => z.string().trim().max(max);
const optionalUrl = z.union([z.literal(''), z.url().max(URL_MAX)]);

export const RESUME_NAME = 'sadra';

export const resumeNameSchema = z.object({ name: z.enum([RESUME_NAME]) });
export const resumeSearchSchema = z.object({
    cv: z.uuid().optional(),
    download: z.literal('1').optional(),
    letter: z.uuid().optional(),
});

export const resumeLocaleSchema = z.enum(Locale, {
    error: errorText('resume.languageRequired'),
});

export const resumeDocumentIdSchema = z.object({ id: z.uuid() });

export const resumeTranslateSchema = resumeDocumentIdSchema.extend({
    locale: resumeLocaleSchema,
});

export const coverLetterBodySchema = richTextWithin(
    COVER_LETTER_BODY_MAX,
    errorText('resume.letterTooLong', { max: COVER_LETTER_BODY_MAX }),
).refine(
    (document) => !isRichTextBlank(document),
    errorText('resume.letterRequired'),
);

export const coverLetterInputSchema = z.object({
    body: coverLetterBodySchema,
    company: optionalText(RESUME_TITLE_MAX),
    locale: resumeLocaleSchema,
    title: requiredText(
        errorText('resume.letterTitleRequired'),
        RESUME_TITLE_MAX,
    ),
});

export const coverLetterUpdateSchema = coverLetterInputSchema
    .omit({ locale: true })
    .extend(resumeDocumentIdSchema.shape);

export enum CvLanguageLevel {
    Conversational = 'conversational',
    Elementary = 'elementary',
    Fluent = 'fluent',
    Native = 'native',
    Professional = 'professional',
}

export const CV_LANGUAGE_LEVELS: readonly CvLanguageLevel[] = [
    CvLanguageLevel.Elementary,
    CvLanguageLevel.Conversational,
    CvLanguageLevel.Professional,
    CvLanguageLevel.Fluent,
    CvLanguageLevel.Native,
];

export enum CvSectionKind {
    Entries = 'entries',
    Languages = 'languages',
    Skills = 'skills',
}

export const cvLinkSchema = z.object({
    title: requiredText(errorText('resume.linkNameRequired')),
    url: z.url().max(URL_MAX),
});

export const CV_MONTHS: readonly number[] = Array.from(
    { length: MONTHS_PER_YEAR },
    (_, index) => index + 1,
);

const YEAR_TOO_EARLY = errorText('resume.yearMin', {
    year: String(CV_YEAR_MIN),
});
const YEAR_TOO_LATE = errorText('resume.yearMax', {
    year: String(CV_YEAR_MAX),
});

export const cvMonthSchema = z.object({
    month: z
        .number({ error: errorText('resume.monthRequired') })
        .int()
        .min(1, errorText('resume.monthRequired'))
        .max(MONTHS_PER_YEAR, errorText('resume.monthRequired')),
    year: z
        .number({ error: errorText('resume.yearRequired') })
        .int(errorText('resume.yearWhole'))
        .min(CV_YEAR_MIN, YEAR_TOO_EARLY)
        .max(CV_YEAR_MAX, YEAR_TOO_LATE),
});

export function cvMonthDate({ month, year }: CvMonth): Date {
    return new Date(Date.UTC(year, month - 1));
}

export function cvMonthOf(date: Date): CvMonth {
    return { month: date.getUTCMonth() + 1, year: date.getUTCFullYear() };
}

export const cvPeriodSchema = z
    .object({ end: cvMonthSchema.nullable(), start: cvMonthSchema })
    .refine(
        ({ end, start }) =>
            end === null ||
            cvMonthDate(end).getTime() >= cvMonthDate(start).getTime(),
        { error: errorText('resume.periodOrder'), path: ['end'] },
    );

export const cvHighlightSchema = z.object({
    text: requiredText(errorText('resume.bulletRequired'), CV_HIGHLIGHT_MAX),
});

const cvSummarySchema = richTextWithin(
    CV_SUMMARY_MAX,
    errorText('resume.summaryTooLong', { max: CV_SUMMARY_MAX }),
);

const cvSkillNameSchema = requiredText(errorText('resume.skillNameRequired'));

export const cvEntrySchema = z.object({
    clients: z.array(cvLinkSchema).max(CV_LIST_MAX),
    depth: z.number().int().min(0).max(2).optional(),
    highlights: z.array(cvHighlightSchema).max(CV_LIST_MAX),
    location: optionalText(),
    locationUrl: optionalUrl,
    period: cvPeriodSchema.nullable(),
    role: optionalText(),
    skills: z.array(cvSkillNameSchema).max(CV_LIST_MAX),
    summary: cvSummarySchema,
    title: requiredText(errorText('resume.entryTitleRequired')),
    url: optionalUrl,
});

export const cvSkillGroupSchema = z.object({
    items: z
        .array(cvSkillNameSchema)
        .min(1, errorText('resume.skillRequired'))
        .max(CV_LIST_MAX),
    label: requiredText(errorText('resume.groupNameRequired')),
});

export const cvLanguageSchema = z.object({
    code: z.custom<LanguageCode>(
        (value) => typeof value === 'string' && ISO6391.validate(value),
        errorText('resume.languageRequired'),
    ),
    level: z.enum(CvLanguageLevel, {
        error: errorText('resume.levelRequired'),
    }),
});

const cvSectionBaseSchema = z.object({
    id: requiredText(errorText('resume.sectionIdRequired'), RESUME_TITLE_MAX),
    title: requiredText(
        errorText('resume.sectionTitleRequired'),
        RESUME_TITLE_MAX,
    ),
});

const cvSectionSchema = z.discriminatedUnion('kind', [
    cvSectionBaseSchema.extend({
        entries: z.array(cvEntrySchema).max(CV_ENTRIES_MAX),
        kind: z.literal(CvSectionKind.Entries),
        startOnNewPage: z.boolean().optional(),
    }),
    cvSectionBaseSchema.extend({
        groups: z.array(cvSkillGroupSchema).max(CV_LIST_MAX),
        kind: z.literal(CvSectionKind.Skills),
    }),
    cvSectionBaseSchema.extend({
        kind: z.literal(CvSectionKind.Languages),
        languages: z.array(cvLanguageSchema).max(CV_LIST_MAX),
    }),
]);

const cvSectionsSchema = z
    .array(cvSectionSchema)
    .max(CV_SECTIONS_MAX)
    .superRefine((sections, context) => {
        const ids = new Set<string>();
        const kinds = new Set<CvSectionKind>();
        for (const [index, section] of sections.entries()) {
            if (ids.has(section.id)) {
                context.addIssue({
                    code: 'custom',
                    message: errorText('resume.sectionIdUnique'),
                    path: [index, 'id'],
                });
            }
            if (
                section.kind !== CvSectionKind.Entries &&
                kinds.has(section.kind)
            ) {
                context.addIssue({
                    code: 'custom',
                    message: errorText('resume.sectionKindLimit'),
                    path: [index, 'kind'],
                });
            }
            ids.add(section.id);
            kinds.add(section.kind);
        }
    });

export const cvDocumentSchema = z.object({
    headline: requiredText(errorText('resume.headlineRequired')),
    sections: cvSectionsSchema,
    summary: cvSummarySchema,
});

export const cvInputSchema = z.object({
    document: cvDocumentSchema,
    locale: resumeLocaleSchema,
    title: requiredText(errorText('resume.cvTitleRequired'), RESUME_TITLE_MAX),
});

export const cvUpdateSchema = cvInputSchema
    .omit({ locale: true })
    .extend(resumeDocumentIdSchema.shape);

export type CoverLetterInput = z.infer<typeof coverLetterInputSchema>;
export type CvDocument = z.infer<typeof cvDocumentSchema>;
export type CvEntry = z.infer<typeof cvEntrySchema>;
export type CvHighlight = z.infer<typeof cvHighlightSchema>;
export type CvInput = z.infer<typeof cvInputSchema>;
export type CvLanguage = z.infer<typeof cvLanguageSchema>;
export type CvLink = z.infer<typeof cvLinkSchema>;
export type CvMonth = z.infer<typeof cvMonthSchema>;
export type CvPeriod = z.infer<typeof cvPeriodSchema>;
export type CvSection = z.infer<typeof cvSectionSchema>;
export type CvSkillGroup = z.infer<typeof cvSkillGroupSchema>;
export type ResumeName = z.infer<typeof resumeNameSchema>['name'];
export type ResumeSearch = z.infer<typeof resumeSearchSchema>;
