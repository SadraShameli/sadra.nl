import { pdf } from '@react-pdf/renderer';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { EMPTY_CV_ENTRY } from '~/app/(app)/resume/_components/cvEditor/cvPaths';
import { ResumeDocument } from '~/app/(app)/resume/_pdf/ResumeDocument';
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

const pdfNodeSchema = z.object({
    get children() {
        return z.array(pdfNodeSchema).optional();
    },
    value: z.string().optional(),
});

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

        const container: unknown = pdf(document).container;
        const texts = textNodes(
            z.object({ document: pdfNodeSchema }).parse(container).document,
        );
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
});
