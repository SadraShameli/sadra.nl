import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import {
    CV_LANGUAGE_CODES,
    defaultCvSections,
    ResumeFormat,
    ResumePdfKind,
} from '~/lib/resume';
import { CV_LANGUAGE_LEVELS, CV_MONTHS } from '~/lib/schemas/resume';

import { textsMissingGlyphs } from './pdfGlyphs';

function renderedText(format: ResumeFormat): string[] {
    return [
        ...CV_MONTHS.map((month) =>
            format.period({ end: null, start: { month, year: 2024 } }),
        ),
        ...CV_MONTHS.map((month) => format.monthName(month)),
        ...defaultCvSections(format.locale).map(({ title }) => title),
        ...Object.values(ResumePdfKind).map((kind) =>
            format.documentLabel(kind),
        ),
        ...CV_LANGUAGE_LEVELS.map((level) => format.languageLevel(level)),
        ...CV_LANGUAGE_CODES.map((code) => format.languageName(code)),
        format.clientsLabel(),
        format.coverLetterTitle(),
        format.list(['React', 'Next.js', 'tRPC']),
        format.skillsLabel(),
    ];
}

describe('the resume PDF font', () => {
    it.each(Object.values(Locale))(
        'has a glyph for every character the %s PDF can print',
        (locale) => {
            const texts = renderedText(new ResumeFormat(locale));

            expect(textsMissingGlyphs(texts)).toEqual([]);
        },
    );
});
