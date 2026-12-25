import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import {
    CV_LANGUAGE_CODES,
    defaultCvSections,
    defaultSectionTitlesIn,
    ResumeFormat,
    ResumePdfKind,
} from '~/lib/resume';
import { CvSectionKind } from '~/lib/schemas/resume';

const english = new ResumeFormat(Locale.English);
const dutch = new ResumeFormat(Locale.Dutch);

const AUTHOR = 'Sadra Shameli';
const JUNE_2024 = { month: 6, year: 2024 };
const DECEMBER_2021 = { month: 12, year: 2021 };

describe('ResumeFormat', () => {
    it('creates new sections with titles in the document language', () => {
        const englishSections = defaultCvSections(Locale.English);
        const dutchSections = defaultCvSections(Locale.Dutch);
        expect(englishSections.map(({ title }) => title)).toEqual([
            'Experience',
            'Projects',
            'Technical skills',
            'Languages',
            'Education',
        ]);
        expect(dutchSections.map(({ title }) => title)).toEqual([
            'Werkervaring',
            'Projecten',
            'Technische vaardigheden',
            'Talen',
            'Opleiding',
        ]);
        expect(englishSections.map(({ kind }) => kind)).toEqual([
            CvSectionKind.Entries,
            CvSectionKind.Entries,
            CvSectionKind.Skills,
            CvSectionKind.Languages,
            CvSectionKind.Entries,
        ]);
    });

    it('still translates a standard title saved with its old capitals', () => {
        expect(
            defaultSectionTitlesIn(
                [{ title: 'Technical Skills' }, { title: 'My garden' }],
                Locale.Dutch,
            ),
        ).toEqual(['Technische vaardigheden', 'My garden']);
    });

    it('names the first month of a year in every time zone', () => {
        expect(english.month({ month: 1, year: 2024 })).toBe('Jan 2024');
        expect(dutch.month({ month: 3, year: 2024 })).toBe('mrt 2024');
    });

    it('ends an ongoing period with the localized word for now', () => {
        expect(english.period({ end: null, start: JUNE_2024 })).toBe(
            'Jun 2024 - Present',
        );
        expect(dutch.period({ end: null, start: JUNE_2024 })).toBe(
            'jun 2024 - heden',
        );
    });

    it('joins a closed period from start to end', () => {
        expect(english.period({ end: JUNE_2024, start: DECEMBER_2021 })).toBe(
            'Dec 2021 - Jun 2024',
        );
    });

    it('lists skills with commas and no closing conjunction', () => {
        expect(english.list(['React', 'Next.js', 'tRPC'])).toBe(
            'React, Next.js, tRPC',
        );
        expect(dutch.list(['React', 'Next.js', 'tRPC'])).toBe(
            'React, Next.js, tRPC',
        );
    });

    it('keeps each link element when it lists them', () => {
        const links = [
            createElement('a', { href: 'https://a.nl', key: 'a' }, 'A'),
            createElement('a', { href: 'https://b.nl', key: 'b' }, 'B'),
        ];
        const markup = renderToStaticMarkup(
            createElement('p', null, english.linkList(links)),
        );

        expect(markup).toBe(
            '<p><a href="https://a.nl">A</a>, <a href="https://b.nl">B</a></p>',
        );
    });

    it('titles the PDF and its file in the document language', () => {
        expect(english.documentTitle(AUTHOR, ResumePdfKind.Cv)).toBe(
            'Sadra Shameli - CV',
        );
        expect(dutch.documentTitle(AUTHOR, ResumePdfKind.Cv)).toBe(
            'Sadra Shameli - Curriculum vitae',
        );
        expect(dutch.fileTitle(AUTHOR, ResumePdfKind.CoverLetter, 'Acme')).toBe(
            'Sadra Shameli - Motivatiebrief - Acme',
        );
    });

    it.each(['Quantitative Developer', 'Software Engineer'])(
        'uses CV and the language suffix for %s downloads',
        (title) => {
            expect(english.fileTitle(AUTHOR, ResumePdfKind.Cv, title)).toBe(
                `Sadra Shameli - CV - ${title} (EN)`,
            );
            expect(dutch.fileTitle(AUTHOR, ResumePdfKind.Cv, title)).toBe(
                `Sadra Shameli - CV - ${title} (NL)`,
            );
        },
    );

    it('prints a title with message syntax as written', () => {
        expect(
            english.fileTitle(AUTHOR, ResumePdfKind.Cv, "Acme's {backend}"),
        ).toBe("Sadra Shameli - CV - Acme's {backend} (EN)");
    });

    it('offers each document language by name', () => {
        expect(english.localeOptions()).toEqual([
            { code: Locale.Dutch, name: 'Dutch' },
            { code: Locale.English, name: 'English' },
        ]);
        expect(dutch.localeOptions()).toEqual([
            { code: Locale.English, name: 'Engels' },
            { code: Locale.Dutch, name: 'Nederlands' },
        ]);
    });

    it('offers languages named in every resume locale, sorted by name', () => {
        const options = english.languageOptions();
        const names = options.map(({ name }) => name);

        expect(options.map(({ code }) => code)).toEqual(
            expect.arrayContaining(['ak', 'en', 'fa', 'nl']),
        );
        expect(options).toHaveLength(CV_LANGUAGE_CODES.length);
        expect(new Set(names).size).toBe(names.length);
        expect(names).toEqual(
            names.toSorted(new Intl.Collator(Locale.English).compare),
        );
    });
});
