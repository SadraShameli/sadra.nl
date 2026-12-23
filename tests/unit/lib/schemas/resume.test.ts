import { describe, expect, it } from 'vitest';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import {
    CV_SECTIONS_MAX,
    cvDocumentSchema,
    CvLanguageLevel,
    cvLanguageSchema,
    cvPeriodSchema,
    CvSectionKind,
    cvSkillGroupSchema,
    resumeLocaleSchema,
    resumeTranslateSchema,
} from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

const JUNE_2024 = { month: 6, year: 2024 };
const DECEMBER_2021 = { month: 12, year: 2021 };

describe('cvPeriodSchema', () => {
    it('accepts an ongoing period and one that ends in its start month', () => {
        expect(
            cvPeriodSchema.safeParse({ end: null, start: JUNE_2024 }).success,
        ).toBe(true);
        expect(
            cvPeriodSchema.safeParse({ end: JUNE_2024, start: JUNE_2024 })
                .success,
        ).toBe(true);
    });

    it('puts an end before the start on the end field', () => {
        const result = cvPeriodSchema.safeParse({
            end: DECEMBER_2021,
            start: JUNE_2024,
        });

        expect(result.error?.issues.map((issue) => issue.path)).toEqual([
            ['end'],
        ]);
    });

    it('asks for a year when the year input is empty', () => {
        const result = cvPeriodSchema.safeParse({
            end: null,
            start: { month: 6, year: NaN },
        });

        expect(
            result.error?.issues.map((issue) =>
                errorTextIn(Locale.English)(issue.message),
            ),
        ).toEqual(['Enter a year']);
    });
});

const ENTRIES = {
    entries: [],
    id: 'one',
    kind: CvSectionKind.Entries,
    title: 'Research',
};
const SKILLS = {
    groups: [],
    id: 'two',
    kind: CvSectionKind.Skills,
    title: 'Toolkit',
};
const LANGUAGES = {
    id: 'three',
    kind: CvSectionKind.Languages,
    languages: [],
    title: 'Languages',
};

function parseSections(sections: readonly unknown[]) {
    return cvDocumentSchema.safeParse({
        headline: 'Developer',
        sections,
        summary: plainRichTextDocument(''),
    });
}

describe('CV sections', () => {
    it('keeps multiple entry sections and custom titles in document order', () => {
        const sections = [
            SKILLS,
            ENTRIES,
            LANGUAGES,
            { ...ENTRIES, id: 'four', title: 'Selected work' },
        ];

        expect(parseSections(sections).data?.sections).toEqual(sections);
        expect(parseSections([]).success).toBe(true);
    });

    it('requires the payload that matches the section kind', () => {
        expect(
            parseSections([{ ...ENTRIES, kind: CvSectionKind.Skills }]).success,
        ).toBe(false);
        expect(parseSections([{ ...SKILLS, kind: 'projects' }]).success).toBe(
            false,
        );
        expect(parseSections([{ ...LANGUAGES, title: ' ' }]).success).toBe(
            false,
        );
    });

    it.each([SKILLS, LANGUAGES])(
        'rejects a second $kind section',
        (section) => {
            const result = parseSections([
                section,
                { ...section, id: 'duplicate-kind' },
            ]);

            expect(result.error?.issues.map(({ path }) => path)).toEqual([
                ['sections', 1, 'kind'],
            ]);
        },
    );

    it('requires unique IDs and enforces the maximum number of sections', () => {
        expect(
            parseSections([ENTRIES, { ...SKILLS, id: ENTRIES.id }]).success,
        ).toBe(false);
        const sections = Array.from(
            { length: CV_SECTIONS_MAX },
            (_, index) => ({
                ...ENTRIES,
                id: String(index),
            }),
        );

        expect(parseSections(sections).success).toBe(true);
        expect(parseSections([...sections, SKILLS]).success).toBe(false);
    });
});

describe('cvLanguageSchema', () => {
    it('only takes ISO 639-1 language codes', () => {
        expect(
            cvLanguageSchema.safeParse({
                code: 'fa',
                level: CvLanguageLevel.Native,
            }).success,
        ).toBe(true);
        expect(
            cvLanguageSchema.safeParse({
                code: 'xx',
                level: CvLanguageLevel.Native,
            }).success,
        ).toBe(false);
    });
});

describe('resumeLocaleSchema', () => {
    it('only takes the languages a CV or letter is written in', () => {
        expect(resumeLocaleSchema.safeParse(Locale.Dutch).success).toBe(true);
        expect(resumeLocaleSchema.safeParse('de').success).toBe(false);
    });

    it('needs a language to add a version in', () => {
        const result = resumeTranslateSchema.safeParse({
            id: '9b2c7a10-1f4e-4c2a-8d3e-5a6b7c8d9e0f',
        });

        expect(result.error?.issues.map((issue) => issue.path)).toEqual([
            ['locale'],
        ]);
    });
});

describe('cvSkillGroupSchema', () => {
    it('needs at least one skill in a group', () => {
        expect(
            cvSkillGroupSchema.safeParse({ items: [], label: 'Frontend' })
                .success,
        ).toBe(false);
    });
});

describe('cvDocumentSchema summary', () => {
    it('takes formatted text and no longer a bare string', () => {
        expect(parseSections([]).success).toBe(true);
        expect(
            cvDocumentSchema.safeParse({
                headline: 'Developer',
                sections: [],
                summary: 'Plain text',
            }).success,
        ).toBe(false);
    });
});
