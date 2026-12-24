import { describe, expect, it, vi } from 'vitest';

import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { ResumePdfKind } from '~/lib/resume';
import {
    coverLetterUpdateSchema,
    type CvDocument,
    cvDocumentSchema,
    CvSectionKind,
} from '~/lib/schemas/resume';
import {
    plainRichTextDocument,
    type RichTextDocument,
    RichTextNodeType,
} from '~/lib/schemas/richText';
import { resumeRouter } from '~/server/api/routers/resume';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    assertInsertedForUser,
    assertUserScopedWhere,
    createFakeDatabase,
    type FakeRow,
    insertedColumnValues,
} from '../fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

const ROOT_ID = 'root-1';
const LETTER_ID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
const GROUP_ID = '7c1d2e3f-4a5b-4c6d-8e7f-901a2b3c4d5e';
const LANGUAGE_CHECK = /"locale" = \$\d/;

function letterBody(...paragraphs: string[]): RichTextDocument {
    return {
        content: paragraphs.map((text) => ({
            content: [{ text, type: RichTextNodeType.Text }],
            type: RichTextNodeType.Paragraph,
        })),
        type: RichTextNodeType.Doc,
    };
}

const EMPTY_BODY: RichTextDocument = {
    content: [{ type: RichTextNodeType.Paragraph }],
    type: RichTextNodeType.Doc,
};
const LETTER_ROW: FakeRow = {
    body: letterBody('Dear hiring team,'),
    company: 'Acme',
    id: LETTER_ID,
    locale: Locale.English,
    title: 'Acme: Backend developer',
    translation_group_id: GROUP_ID,
    updated_at: new Date('2026-12-01T00:00:00Z'),
};
const INPUT = {
    body: letterBody('Dear team,'),
    company: '',
    locale: Locale.English,
    title: 'General',
};

function caller(
    role: string,
    rows: FakeRow[] = [LETTER_ROW],
    takenLanguages: FakeRow[] = [],
) {
    const { database, queries } = createFakeDatabase(({ text }) =>
        LANGUAGE_CHECK.test(text) ? takenLanguages : rows,
    );
    const session = {
        user: { email: 'owner@x.test', id: ROOT_ID, role },
    };
    const call = createCallerFactory(
        createTRPCRouter({ resume: resumeRouter }),
    )({ db: database, headers: new Headers(), session: session as never });
    return { call, queries };
}

describe('the cover letter router', () => {
    it('scopes reads, updates and deletes to the signed in owner', async () => {
        const { call, queries } = caller('root');

        await call.resume.coverLetters.list();
        await call.resume.coverLetters.update({ ...INPUT, id: LETTER_ID });
        await call.resume.coverLetters.delete({ id: LETTER_ID });

        expect(queries).toHaveLength(3);
        for (const query of queries) assertUserScopedWhere(query, ROOT_ID);
    });

    it('stores a new letter for its owner with an empty company as null', async () => {
        const { call, queries } = caller('root');

        await call.resume.coverLetters.create(INPUT);

        const [insert] = queries;
        expect(insert).toBeDefined();
        if (insert === undefined) return;
        assertInsertedForUser(insert, ROOT_ID);
        expect(insert.params).not.toContain('');
    });

    it('keeps a copied title within the limit the editor saves', async () => {
        const longTitle = 'A'.repeat(118);
        const { call, queries } = caller('root', [
            { ...LETTER_ROW, title: longTitle },
        ]);

        await call.resume.coverLetters.duplicate({ id: LETTER_ID });

        const [, insert] = queries;
        if (insert === undefined) throw new Error('expected an insert');
        const [title] = insertedColumnValues(insert, 'title');
        expect(title).toMatch(/ \(copy\)$/);
        expect(
            coverLetterUpdateSchema.shape.title.safeParse(title).success,
        ).toBe(true);
    });

    it('copies every language of a letter the owner has into a new document', async () => {
        const dutch = {
            ...LETTER_ROW,
            id: '5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c8d',
            locale: Locale.Dutch,
            title: 'Acme: Backend-ontwikkelaar',
        };
        const { call, queries } = caller('root', [LETTER_ROW, dutch]);

        await call.resume.coverLetters.duplicate({ id: LETTER_ID });

        const [read, insert] = queries;
        if (read === undefined || insert === undefined) {
            throw new Error('expected a read and an insert');
        }
        assertUserScopedWhere(read, ROOT_ID);
        assertInsertedForUser(insert, ROOT_ID);
        expect(insert.params).toContain('Acme: Backend developer (copy)');
        expect(insert.params).toContain('Acme: Backend-ontwikkelaar (copy)');
        expect(insert.params).not.toContain(GROUP_ID);
        const groups = insertedColumnValues(insert, 'translation_group_id');
        expect(groups).toHaveLength(2);
        expect(new Set(groups).size).toBe(1);
    });

    it('adds a language as a version of the same letter', async () => {
        const { call, queries } = caller('root');

        await call.resume.coverLetters.addLanguage({
            id: LETTER_ID,
            locale: Locale.Dutch,
        });

        const [read, check, insert] = queries;
        if (read === undefined || check === undefined || insert === undefined) {
            throw new Error('expected a read, a language check and an insert');
        }
        assertUserScopedWhere(read, ROOT_ID);
        assertUserScopedWhere(check, ROOT_ID);
        assertInsertedForUser(insert, ROOT_ID);
        expect(insert.params).toContain(GROUP_ID);
        expect(insert.params).toContain(Locale.Dutch);
    });

    it('refuses a language the letter already has', async () => {
        const { call, queries } = caller('root', [LETTER_ROW], [LETTER_ROW]);

        await expect(
            call.resume.coverLetters.addLanguage({
                id: LETTER_ID,
                locale: Locale.English,
            }),
        ).rejects.toMatchObject({
            code: 'CONFLICT',
            message: errorText('resume.languageTaken', {
                document: ResumePdfKind.CoverLetter,
                language: Locale.English,
            }),
        });
        expect(queries).toHaveLength(2);
    });

    it('lists the languages of one letter as one document', async () => {
        const dutch = {
            ...LETTER_ROW,
            id: '5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c8d',
            locale: Locale.Dutch,
        };
        const { call } = caller('root', [LETTER_ROW, dutch]);

        const documents = await call.resume.coverLetters.list();

        expect(
            documents.map(({ id, versions }) => [
                id,
                versions.map(({ locale }) => locale),
            ]),
        ).toEqual([[GROUP_ID, [Locale.English, Locale.Dutch]]]);
    });

    it('keeps a version in its language on edit', async () => {
        const { call, queries } = caller('root');

        await call.resume.coverLetters.update({ ...INPUT, id: LETTER_ID });

        const [update] = queries;
        if (update === undefined) throw new Error('expected an update');
        expect(update.text).not.toMatch(/"locale" =/);
        expect(update.params).not.toContain(Locale.English);
    });

    it('deletes one language or every language, only for the owner', async () => {
        const { call, queries } = caller('root');

        await call.resume.coverLetters.deleteLanguage({ id: LETTER_ID });
        await call.resume.coverLetters.delete({ id: LETTER_ID });

        const [one, every] = queries;
        if (one === undefined || every === undefined) {
            throw new Error('expected two deletes');
        }
        assertUserScopedWhere(one, ROOT_ID);
        assertUserScopedWhere(every, ROOT_ID);
        expect(every.text).toMatch(
            /"translation_group_id" in \(select "translation_group_id"/,
        );
    });

    it('refuses a letter without any text before it reaches the database', async () => {
        const { call, queries } = caller('root');

        await expect(
            call.resume.coverLetters.create({ ...INPUT, body: EMPTY_BODY }),
        ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
        expect(queries).toHaveLength(0);
    });

    it('lists a letter it cannot read but refuses to copy its body', async () => {
        const { call } = caller('root', [
            { ...LETTER_ROW, body: 'Dear hiring team,' },
        ]);

        const [document] = await call.resume.coverLetters.list();
        expect(document?.versions).toMatchObject([
            { body: null, id: LETTER_ID },
        ]);
        await expect(
            call.resume.coverLetters.duplicate({ id: LETTER_ID }),
        ).rejects.toThrow();
    });

    it('reports a letter outside the owner as not found', async () => {
        const { call } = caller('root', []);

        await expect(
            call.resume.coverLetters.duplicate({ id: LETTER_ID }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
        await expect(
            call.resume.coverLetters.delete({ id: LETTER_ID }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    });

    it('refuses anyone who is not root', async () => {
        const { call, queries } = caller('user');

        await expect(call.resume.coverLetters.list()).rejects.toMatchObject({
            code: 'FORBIDDEN',
        });
        expect(queries).toHaveLength(0);
    });
});

const CV_ID = '9b2c7a10-1f4e-4c2a-8d3e-5a6b7c8d9e0f';
const CV_DOCUMENT: CvDocument = {
    headline: 'Full-Stack Developer',
    sections: [
        {
            entries: [],
            id: 'custom-work',
            kind: CvSectionKind.Entries,
            title: 'Client Projects',
        },
    ],
    summary: plainRichTextDocument(''),
};
const CV_ROW: FakeRow = {
    document: CV_DOCUMENT,
    id: CV_ID,
    locale: Locale.English,
    title: 'Full-Stack Developer',
    translation_group_id: GROUP_ID,
    updated_at: new Date('2026-12-01T00:00:00Z'),
};
const CV_INPUT = {
    document: CV_DOCUMENT,
    locale: Locale.English,
    title: 'Acme: Backend',
};

describe('the language refusal', () => {
    it.each([
        [ResumePdfKind.CoverLetter, 'Cover letter already in English'],
        [ResumePdfKind.Cv, 'CV already in English'],
    ])('names the document and the language for %s', (document, message) => {
        expect(
            errorTextIn(Locale.English)(
                errorText('resume.languageTaken', {
                    document,
                    language: Locale.English,
                }),
            ),
        ).toBe(message);
    });
});

describe('the CV router', () => {
    it('scopes reads, updates and deletes to the signed in owner', async () => {
        const { call, queries } = caller('root', [CV_ROW]);

        await call.resume.cvs.list();
        await call.resume.cvs.get({ id: CV_ID });
        await call.resume.cvs.update({ ...CV_INPUT, id: CV_ID });
        await call.resume.cvs.delete({ id: CV_ID });

        expect(queries).toHaveLength(4);
        for (const query of queries) assertUserScopedWhere(query, ROOT_ID);
    });

    it('stores a new CV for its owner', async () => {
        const { call, queries } = caller('root', [CV_ROW]);

        await call.resume.cvs.create(CV_INPUT);

        const [insert] = queries;
        if (insert === undefined) throw new Error('expected an insert');
        assertInsertedForUser(insert, ROOT_ID);
    });

    it('copies a CV the owner has into a new document', async () => {
        const { call, queries } = caller('root', [CV_ROW]);

        await call.resume.cvs.duplicate({ id: CV_ID });

        const [read, insert] = queries;
        if (read === undefined || insert === undefined) {
            throw new Error('expected a read and an insert');
        }
        assertUserScopedWhere(read, ROOT_ID);
        assertInsertedForUser(insert, ROOT_ID);
        expect(insert.params).toContain('Full-Stack Developer (copy)');
        expect(insert.params).toContain(
            JSON.stringify(cvDocumentSchema.parse(CV_DOCUMENT)),
        );
        expect(insert.params).not.toContain(GROUP_ID);
    });

    it('adds a language as a version of the same CV, once', async () => {
        const { call, queries } = caller('root', [CV_ROW]);

        await call.resume.cvs.addLanguage({
            id: CV_ID,
            locale: Locale.Dutch,
        });

        const insert = queries.at(-1);
        if (insert === undefined) throw new Error('expected an insert');
        assertInsertedForUser(insert, ROOT_ID);
        expect(insert.params).toContain(GROUP_ID);
        expect(insert.params).toContain(Locale.Dutch);
        await expect(
            caller('root', [CV_ROW], [CV_ROW]).call.resume.cvs.addLanguage({
                id: CV_ID,
                locale: Locale.English,
            }),
        ).rejects.toMatchObject({
            code: 'CONFLICT',
            message: errorText('resume.languageTaken', {
                document: ResumePdfKind.Cv,
                language: Locale.English,
            }),
        });
    });

    it('keeps a version in its language on edit', async () => {
        const { call, queries } = caller('root', [CV_ROW]);

        await call.resume.cvs.update({ ...CV_INPUT, id: CV_ID });

        const [update] = queries;
        if (update === undefined) throw new Error('expected an update');
        expect(update.text).not.toMatch(/"locale" =/);
        expect(update.params).not.toContain(Locale.English);
    });

    it('reports a CV outside the owner as not found', async () => {
        const { call } = caller('root', []);

        await expect(call.resume.cvs.get({ id: CV_ID })).rejects.toMatchObject({
            code: 'NOT_FOUND',
        });
    });

    it('fails loudly on a stored document that no longer matches the schema', async () => {
        const { call } = caller('root', [
            { ...CV_ROW, document: { headline: 'Broken' } },
        ]);

        await expect(call.resume.cvs.get({ id: CV_ID })).rejects.toThrow();
    });

    it('refuses anyone who is not root', async () => {
        const { call, queries } = caller('user');

        await expect(call.resume.cvs.list()).rejects.toMatchObject({
            code: 'FORBIDDEN',
        });
        expect(queries).toHaveLength(0);
    });
});
