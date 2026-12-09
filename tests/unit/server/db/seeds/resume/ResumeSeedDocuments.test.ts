import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';

import { defaultCvSections } from '~/lib/resume';
import { ResumeLocale } from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';
import { loadResumeSeedDocuments } from '~/server/db/seeds/resume/ResumeSeedDocuments';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));

const EXAMPLE_CV = {
    document: {
        headline: 'Developer',
        sections: defaultCvSections(ResumeLocale.English),
        summary: plainRichTextDocument('Builds things.'),
    },
    locale: ResumeLocale.English,
    title: 'Example CV',
};

const EXAMPLE_LETTER = {
    body: plainRichTextDocument('Dear team,'),
    company: '',
    locale: ResumeLocale.English,
    title: 'Example letter',
};

describe('loadResumeSeedDocuments', () => {
    let folder: string;

    beforeEach(async () => {
        folder = await mkdtemp(path.join(tmpdir(), 'resume-seed-'));
    });

    afterEach(async () => {
        await rm(folder, { force: true, recursive: true });
    });

    it('reads the grouped CVs and letters from the private file', async () => {
        const file = path.join(folder, 'documents.json');
        await writeFile(
            file,
            JSON.stringify({
                coverLetters: [[EXAMPLE_LETTER]],
                cvs: [[EXAMPLE_CV]],
            }),
        );

        await expect(loadResumeSeedDocuments(file)).resolves.toEqual({
            coverLetters: [[EXAMPLE_LETTER]],
            cvs: [[EXAMPLE_CV]],
        });
    });

    it('returns null when the private file is missing, so a public clone seeds the rest', async () => {
        await expect(
            loadResumeSeedDocuments(path.join(folder, 'missing.json')),
        ).resolves.toBeNull();
    });

    it('refuses a file whose documents the site could not store', async () => {
        const file = path.join(folder, 'documents.json');
        await writeFile(
            file,
            JSON.stringify({
                coverLetters: [],
                cvs: [[{ ...EXAMPLE_CV, title: '' }]],
            }),
        );

        await expect(loadResumeSeedDocuments(file)).rejects.toBeInstanceOf(
            ZodError,
        );
    });
});
