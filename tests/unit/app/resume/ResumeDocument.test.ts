import { pdf } from '@react-pdf/renderer';
import { getDocumentProxy } from 'unpdf';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { EMPTY_CV_ENTRY } from '~/app/(app)/resume/_components/cvEditor/cvPaths';
import { ResumeDocument } from '~/app/(app)/resume/_pdf/ResumeDocument';
import { resumePdfDocument } from '~/app/(app)/resume/_pdf/resumePdfDocument';
import { ResumeFormat, ResumePdfKind } from '~/lib/resume';
import {
    type CvDocument,
    CvLanguageLevel,
    CvSectionKind,
    ResumeLocale,
} from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

import { pdfLayout, renderCvPdf, textPastRightMargin } from './pdfLayout';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));

const LONG_SKILL_LIST = Array.from(
    { length: 30 },
    (_, index) => `Framework ${String(index + 1)}`,
);

const TWO_LINE_BULLET =
    'Built and shipped a feature for a client with enough words in this sentence to wrap the bullet onto a second line of the page.';
const FILLER_LINES = 30;
const FILLER_SWEEP = Array.from(
    { length: 11 },
    (_, twoLine) => [FILLER_LINES - 2 * twoLine, twoLine] as const,
);
const MAX_FIRST_PAGE_TEXT_BOTTOM = 90;
const ORPHAN_SWEEP = Array.from({ length: 10 }, (_, index) => index + 34);
const SECOND_ENTRY_TITLE = 'Second';

function fillerHighlights(
    oneLine: number,
    twoLine: number,
): { text: string }[] {
    return [
        ...Array.from({ length: oneLine }, (_, index) => ({
            text: `Shipped feature ${String(index + 1)}`,
        })),
        ...Array.from({ length: twoLine }, () => ({ text: TWO_LINE_BULLET })),
    ];
}

function pagedEntriesCv(oneLine: number, twoLine: number): CvDocument {
    return {
        headline: '',
        sections: [
            {
                entries: [
                    {
                        ...EMPTY_CV_ENTRY,
                        highlights: fillerHighlights(oneLine, twoLine),
                        title: 'Filler',
                    },
                ],
                id: 'work',
                kind: CvSectionKind.Entries,
                title: 'Work',
            },
            {
                entries: [
                    {
                        ...EMPTY_CV_ENTRY,
                        highlights: fillerHighlights(6, 0),
                        skills: ['Python'],
                        title: 'Moved',
                    },
                ],
                id: 'projects',
                kind: CvSectionKind.Entries,
                title: 'Projects',
            },
        ],
        summary: plainRichTextDocument(''),
    };
}

function twoEntryCv(fillerBullets: number): CvDocument {
    return {
        headline: '',
        sections: [
            {
                entries: [
                    {
                        ...EMPTY_CV_ENTRY,
                        highlights: fillerHighlights(fillerBullets, 0),
                        title: 'Filler',
                    },
                    {
                        ...EMPTY_CV_ENTRY,
                        highlights: fillerHighlights(4, 0),
                        skills: ['Python'],
                        title: SECOND_ENTRY_TITLE,
                    },
                ],
                id: 'work',
                kind: CvSectionKind.Entries,
                title: 'Work',
            },
        ],
        summary: plainRichTextDocument(''),
    };
}

const pdfNodeSchema = z.object({
    get children() {
        return z.array(pdfNodeSchema).optional();
    },
    value: z.string().optional(),
});

function documentTexts(document: ReturnType<typeof ResumeDocument>): string[] {
    const container: unknown = pdf(document).container;
    return textNodes(
        z.object({ document: pdfNodeSchema }).parse(container).document,
    );
}

function textNodes(node: z.infer<typeof pdfNodeSchema>): string[] {
    return node.value === undefined
        ? (node.children?.flatMap(textNodes) ?? [])
        : [node.value];
}

const DOCUMENT: CvDocument = {
    headline: 'Developer',
    sections: [
        {
            groups: [{ items: ['Python'], label: 'Toolkit' }],
            id: 'toolkit',
            kind: CvSectionKind.Skills,
            title: 'What I use',
        },
        {
            entries: [{ ...EMPTY_CV_ENTRY, title: 'TradingBot' }],
            id: 'systems',
            kind: CvSectionKind.Entries,
            title: 'Systems & Research',
        },
        {
            entries: [{ ...EMPTY_CV_ENTRY, title: 'Acme' }],
            id: 'work',
            kind: CvSectionKind.Entries,
            title: 'Client Work',
        },
        {
            id: 'languages',
            kind: CvSectionKind.Languages,
            languages: [{ code: 'nl', level: CvLanguageLevel.Professional }],
            title: 'Languages I speak',
        },
        {
            entries: [],
            id: 'empty',
            kind: CvSectionKind.Entries,
            title: 'Empty Section',
        },
    ],
    summary: plainRichTextDocument(''),
};

describe('ResumeDocument', () => {
    it('starts a requested section with its first project on a fresh page', async () => {
        const sections = ['Experience', 'Projects'].map((title, index) => ({
            entries: [
                {
                    ...EMPTY_CV_ENTRY,
                    title: index === 0 ? 'Employer' : 'Project',
                },
            ],
            id: title,
            kind: CvSectionKind.Entries as const,
            startOnNewPage: index === 1,
            title,
        }));
        const buffer = await renderCvPdf(
            { ...DOCUMENT, sections },
            ResumeLocale.English,
        );
        const proxy = await getDocumentProxy(new Uint8Array(buffer));
        expect(proxy.numPages).toBe(2);
        const page = await proxy.getPage(2);
        const { items } = await page.getTextContent();
        const texts = items.flatMap((item) =>
            'str' in item ? item.str.toLowerCase() : [],
        );
        expect(texts).toContain('projects');
        expect(texts).toContain('project');
        expect(texts).not.toContain('employer');
    });

    it('indents and scales nested headings and resets for the next employer', async () => {
        const entries = [
            { ...EMPTY_CV_ENTRY, title: 'Employer' },
            { ...EMPTY_CV_ENTRY, depth: 1, title: 'Applications' },
            { ...EMPTY_CV_ENTRY, depth: 2, title: 'Tool' },
            { ...EMPTY_CV_ENTRY, title: 'Next employer' },
        ];
        const buffer = await renderCvPdf(
            {
                ...DOCUMENT,
                sections: [
                    {
                        entries,
                        id: 'jobs',
                        kind: CvSectionKind.Entries,
                        title: 'Jobs',
                    },
                ],
            },
            ResumeLocale.English,
        );
        const proxy = await getDocumentProxy(new Uint8Array(buffer));
        const page = await proxy.getPage(1);
        const { items } = await page.getTextContent();
        function heading(title: string) {
            const item = items.find((run) => 'str' in run && run.str === title);
            if (!item || !('transform' in item)) throw new Error(title);
            return { left: Number(item.transform[4]), size: item.height };
        }
        const employer = heading('Employer');
        const group = heading('Applications');
        const tool = heading('Tool');
        expect(group.left).toBeGreaterThan(employer.left);
        expect(tool.left).toBeGreaterThan(group.left);
        expect(group.size).toBeLessThan(employer.size);
        expect(tool.size).toBeLessThan(group.size);
        expect(heading('Next employer')).toEqual(employer);
    });

    it.each([
        [
            ResumeLocale.English,
            'Rijswijk, Netherlands',
            'Professional working proficiency',
        ],
        [ResumeLocale.Dutch, 'Rijswijk, Nederland', 'Professionele beheersing'],
    ] as const)(
        'prints the localized CV contact details and proficiency in %s',
        async (locale, location, level) => {
            const document = await resumePdfDocument(
                { cv: DOCUMENT, kind: ResumePdfKind.Cv },
                new ResumeFormat(locale),
            );
            const texts = documentTexts(document);
            expect(texts).toEqual(
                expect.arrayContaining([
                    location,
                    level,
                    'sadra.nl/#portfolio',
                    'github.com/SadraShameli',
                    'linkedin.com/in/sadrashameli',
                ]),
            );
        },
    );

    it('prints custom titles in document order while localizing language levels', () => {
        const document = ResumeDocument({
            contact: {
                email: 'owner@example.test',
                links: [],
                location: 'Rijswijk',
                name: 'Owner',
                phone: '',
            },
            content: { cv: DOCUMENT, kind: ResumePdfKind.Cv },
            format: new ResumeFormat(ResumeLocale.Dutch),
            profilePicture: { data: Buffer.alloc(0), format: 'jpg' },
        });

        const texts = documentTexts(document);
        const titles = DOCUMENT.sections
            .filter(({ id }) => id !== 'empty')
            .map(({ title }) => title);
        expect(texts.filter((line) => titles.includes(line))).toEqual(titles);
        expect(texts).toContain('Professionele beheersing');
        expect(texts).not.toContain('Empty Section');
    });

    it('renders repeated skill labels, languages and client links without colliding React keys', () => {
        const consoleError = vi
            .spyOn(console, 'error')
            .mockImplementation(vi.fn());
        const client = { title: 'Acme', url: 'https://acme.test' };
        const repeated: CvDocument = {
            headline: '',
            sections: [
                {
                    groups: [
                        { items: ['React'], label: 'Frontend' },
                        { items: ['SCSS'], label: 'Frontend' },
                    ],
                    id: 'skills',
                    kind: CvSectionKind.Skills,
                    title: 'Skills',
                },
                {
                    entries: [
                        {
                            ...EMPTY_CV_ENTRY,
                            clients: [client, client],
                            title: 'Agency',
                        },
                    ],
                    id: 'work',
                    kind: CvSectionKind.Entries,
                    title: 'Work',
                },
                {
                    id: 'languages',
                    kind: CvSectionKind.Languages,
                    languages: [
                        { code: 'nl', level: CvLanguageLevel.Professional },
                        { code: 'nl', level: CvLanguageLevel.Native },
                    ],
                    title: 'Languages',
                },
            ],
            summary: plainRichTextDocument(''),
        };

        pdf(
            ResumeDocument({
                contact: {
                    email: 'owner@example.test',
                    links: [],
                    location: '',
                    name: 'Owner',
                    phone: '',
                },
                content: { cv: repeated, kind: ResumePdfKind.Cv },
                format: new ResumeFormat(ResumeLocale.English),
                profilePicture: { data: Buffer.alloc(0), format: 'jpg' },
            }),
        );

        const keyWarnings = consoleError.mock.calls.filter((call) =>
            call.some(
                (argument) =>
                    typeof argument === 'string' &&
                    argument.includes('same key'),
            ),
        );
        consoleError.mockRestore();
        expect(keyWarnings).toEqual([]);
    });

    it('wraps a long entry skill list inside the page margin', async () => {
        const layout = await pdfLayout(
            await renderCvPdf(
                {
                    headline: '',
                    sections: [
                        {
                            entries: [
                                {
                                    ...EMPTY_CV_ENTRY,
                                    skills: LONG_SKILL_LIST,
                                    title: 'Acme',
                                },
                            ],
                            id: 'work',
                            kind: CvSectionKind.Entries,
                            title: 'Work',
                        },
                    ],
                    summary: plainRichTextDocument(''),
                },
                ResumeLocale.Dutch,
            ),
        );

        expect(textPastRightMargin(layout)).toEqual([]);
    });

    it.each(FILLER_SWEEP)(
        'fills the first page before breaking after %i short and %i long bullets',
        async (oneLine, twoLine) => {
            const layout = await pdfLayout(
                await renderCvPdf(
                    pagedEntriesCv(oneLine, twoLine),
                    ResumeLocale.English,
                ),
            );

            const firstPageEnd =
                layout.pageCount > 1 ? layout.pageBottoms[0]?.y : undefined;

            expect(firstPageEnd ?? 0).toBeLessThan(MAX_FIRST_PAGE_TEXT_BOTTOM);
        },
    );

    it.each(ORPHAN_SWEEP)(
        'keeps an entry title with its first bullet after %i filler bullets',
        async (fillerBullets) => {
            const layout = await pdfLayout(
                await renderCvPdf(
                    twoEntryCv(fillerBullets),
                    ResumeLocale.English,
                ),
            );

            expect(
                layout.pageBottoms.map(({ text }) => text).slice(0, -1),
            ).not.toContain(SECOND_ENTRY_TITLE);
        },
    );
});
