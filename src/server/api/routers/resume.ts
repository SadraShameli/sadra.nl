import { TRPCError } from '@trpc/server';
import { and, asc, eq, inArray } from 'drizzle-orm';

import { groupTranslations, ResumeFormat } from '~/lib/resume';
import {
    coverLetterBodySchema,
    type CoverLetterInput,
    coverLetterInputSchema,
    coverLetterUpdateSchema,
    cvDocumentSchema,
    cvInputSchema,
    cvUpdateSchema,
    RESUME_TITLE_MAX,
    resumeDocumentIdSchema,
    ResumeLocale,
    resumeTranslateSchema,
} from '~/lib/schemas/resume';
import { createTRPCRouter, rootProcedure } from '~/server/api/trpc';
import { type db, resumeCoverLetter, resumeCv } from '~/server/db';

const COPY_SUFFIX = ' (copy)';

const MESSAGE_FORMAT = new ResumeFormat(ResumeLocale.English);

enum ResumeDocumentNoun {
    CoverLetter = 'Cover letter',
    Cv = 'CV',
}

type ResumeTable = typeof resumeCoverLetter | typeof resumeCv;

const coverLetterColumns = {
    body: resumeCoverLetter.body,
    company: resumeCoverLetter.company,
    id: resumeCoverLetter.id,
    locale: resumeCoverLetter.locale,
    title: resumeCoverLetter.title,
    translationGroupId: resumeCoverLetter.translationGroupId,
    updatedAt: resumeCoverLetter.updatedAt,
};

const cvColumns = {
    document: resumeCv.document,
    id: resumeCv.id,
    locale: resumeCv.locale,
    title: resumeCv.title,
    translationGroupId: resumeCv.translationGroupId,
    updatedAt: resumeCv.updatedAt,
};

async function assertLanguageFree(
    database: typeof db,
    table: ResumeTable,
    noun: ResumeDocumentNoun,
    {
        locale,
        translationGroupId,
        userId,
    }: {
        locale: ResumeLocale;
        translationGroupId: string;
        userId: string;
    },
): Promise<void> {
    const [taken] = await database
        .select({ id: table.id })
        .from(table)
        .where(
            and(
                eq(table.userId, userId),
                eq(table.translationGroupId, translationGroupId),
                eq(table.locale, locale),
            ),
        )
        .limit(1);
    if (taken !== undefined) languageTaken(noun, locale);
}

function copyTitle(title: string): string {
    const room = RESUME_TITLE_MAX - COPY_SUFFIX.length;
    let base = '';
    for (const character of title) {
        if (base.length + character.length > room) break;
        base += character;
    }
    return `${base.trimEnd()}${COPY_SUFFIX}`;
}

function coverLetterValues(input: Omit<CoverLetterInput, 'locale'>) {
    return {
        body: input.body,
        company: input.company === '' ? null : input.company,
        title: input.title,
    };
}

function languageTaken(noun: ResumeDocumentNoun, locale: ResumeLocale): never {
    throw new TRPCError({
        code: 'CONFLICT',
        message: `${noun} already in ${MESSAGE_FORMAT.languageName(locale)}`,
    });
}

function notFound(noun: ResumeDocumentNoun): never {
    throw new TRPCError({ code: 'NOT_FOUND', message: `${noun} not found` });
}

function ownedBy(table: ResumeTable, id: string, userId: string) {
    return and(eq(table.id, id), eq(table.userId, userId));
}

function parsedCoverLetter<Row extends { body: unknown }>(
    row: Row | undefined,
) {
    return row === undefined
        ? notFound(ResumeDocumentNoun.CoverLetter)
        : { ...row, body: coverLetterBodySchema.parse(row.body) };
}

function parsedCv<Row extends { document: unknown }>(row: Row | undefined) {
    return row === undefined
        ? notFound(ResumeDocumentNoun.Cv)
        : { ...row, document: cvDocumentSchema.parse(row.document) };
}

function translationsOf(
    database: typeof db,
    table: ResumeTable,
    id: string,
    userId: string,
) {
    const ownedGroup = database
        .select({ id: table.translationGroupId })
        .from(table)
        .where(ownedBy(table, id, userId));
    return and(
        eq(table.userId, userId),
        inArray(table.translationGroupId, ownedGroup),
    );
}

const coverLettersRouter = createTRPCRouter({
    addLanguage: rootProcedure
        .input(resumeTranslateSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const [source] = await ctx.db
                .select(coverLetterColumns)
                .from(resumeCoverLetter)
                .where(ownedBy(resumeCoverLetter, input.id, userId))
                .limit(1);
            const letter = parsedCoverLetter(source);
            await assertLanguageFree(
                ctx.db,
                resumeCoverLetter,
                ResumeDocumentNoun.CoverLetter,
                {
                    ...input,
                    translationGroupId: letter.translationGroupId,
                    userId,
                },
            );
            const [row] = await ctx.db
                .insert(resumeCoverLetter)
                .values({
                    body: letter.body,
                    company: letter.company,
                    locale: input.locale,
                    title: letter.title,
                    translationGroupId: letter.translationGroupId,
                    userId,
                })
                .returning(coverLetterColumns);
            return parsedCoverLetter(row);
        }),
    create: rootProcedure
        .input(coverLetterInputSchema)
        .mutation(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .insert(resumeCoverLetter)
                .values({
                    ...coverLetterValues(input),
                    locale: input.locale,
                    userId: ctx.session.user.id,
                })
                .returning(coverLetterColumns);
            return parsedCoverLetter(row);
        }),
    delete: rootProcedure
        .input(resumeDocumentIdSchema)
        .mutation(async ({ ctx, input }) => {
            const rows = await ctx.db
                .delete(resumeCoverLetter)
                .where(
                    translationsOf(
                        ctx.db,
                        resumeCoverLetter,
                        input.id,
                        ctx.session.user.id,
                    ),
                )
                .returning({ id: resumeCoverLetter.id });
            return rows.length === 0
                ? notFound(ResumeDocumentNoun.CoverLetter)
                : rows;
        }),
    deleteLanguage: rootProcedure
        .input(resumeDocumentIdSchema)
        .mutation(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .delete(resumeCoverLetter)
                .where(
                    ownedBy(resumeCoverLetter, input.id, ctx.session.user.id),
                )
                .returning({ id: resumeCoverLetter.id });
            return row ?? notFound(ResumeDocumentNoun.CoverLetter);
        }),
    duplicate: rootProcedure
        .input(resumeDocumentIdSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const sources = await ctx.db
                .select(coverLetterColumns)
                .from(resumeCoverLetter)
                .where(
                    translationsOf(ctx.db, resumeCoverLetter, input.id, userId),
                )
                .orderBy(
                    asc(resumeCoverLetter.createdAt),
                    asc(resumeCoverLetter.id),
                );
            if (sources.length === 0) {
                notFound(ResumeDocumentNoun.CoverLetter);
            }
            const translationGroupId = crypto.randomUUID();
            const rows = await ctx.db
                .insert(resumeCoverLetter)
                .values(
                    sources.map((source) => {
                        const letter = parsedCoverLetter(source);
                        return {
                            body: letter.body,
                            company: letter.company,
                            locale: letter.locale,
                            title: copyTitle(letter.title),
                            translationGroupId,
                            userId,
                        };
                    }),
                )
                .returning(coverLetterColumns);
            return rows.map((row) => parsedCoverLetter(row));
        }),
    list: rootProcedure.query(async ({ ctx }) => {
        const rows = await ctx.db
            .select(coverLetterColumns)
            .from(resumeCoverLetter)
            .where(eq(resumeCoverLetter.userId, ctx.session.user.id))
            .orderBy(
                asc(resumeCoverLetter.createdAt),
                asc(resumeCoverLetter.id),
            );
        return groupTranslations(
            rows.map((row) => ({
                ...row,
                body: coverLetterBodySchema.safeParse(row.body).data ?? null,
            })),
        );
    }),
    update: rootProcedure
        .input(coverLetterUpdateSchema)
        .mutation(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .update(resumeCoverLetter)
                .set({ ...coverLetterValues(input), updatedAt: new Date() })
                .where(
                    ownedBy(resumeCoverLetter, input.id, ctx.session.user.id),
                )
                .returning(coverLetterColumns);
            return parsedCoverLetter(row);
        }),
});

const cvsRouter = createTRPCRouter({
    addLanguage: rootProcedure
        .input(resumeTranslateSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const [source] = await ctx.db
                .select(cvColumns)
                .from(resumeCv)
                .where(ownedBy(resumeCv, input.id, userId))
                .limit(1);
            const cv = parsedCv(source);
            await assertLanguageFree(ctx.db, resumeCv, ResumeDocumentNoun.Cv, {
                ...input,
                translationGroupId: cv.translationGroupId,
                userId,
            });
            const [row] = await ctx.db
                .insert(resumeCv)
                .values({
                    document: cv.document,
                    locale: input.locale,
                    title: cv.title,
                    translationGroupId: cv.translationGroupId,
                    userId,
                })
                .returning(cvColumns);
            return parsedCv(row);
        }),
    create: rootProcedure
        .input(cvInputSchema)
        .mutation(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .insert(resumeCv)
                .values({ ...input, userId: ctx.session.user.id })
                .returning(cvColumns);
            return parsedCv(row);
        }),
    delete: rootProcedure
        .input(resumeDocumentIdSchema)
        .mutation(async ({ ctx, input }) => {
            const rows = await ctx.db
                .delete(resumeCv)
                .where(
                    translationsOf(
                        ctx.db,
                        resumeCv,
                        input.id,
                        ctx.session.user.id,
                    ),
                )
                .returning({ id: resumeCv.id });
            return rows.length === 0 ? notFound(ResumeDocumentNoun.Cv) : rows;
        }),
    deleteLanguage: rootProcedure
        .input(resumeDocumentIdSchema)
        .mutation(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .delete(resumeCv)
                .where(ownedBy(resumeCv, input.id, ctx.session.user.id))
                .returning({ id: resumeCv.id });
            return row ?? notFound(ResumeDocumentNoun.Cv);
        }),
    duplicate: rootProcedure
        .input(resumeDocumentIdSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const sources = await ctx.db
                .select(cvColumns)
                .from(resumeCv)
                .where(translationsOf(ctx.db, resumeCv, input.id, userId))
                .orderBy(asc(resumeCv.createdAt), asc(resumeCv.id));
            if (sources.length === 0) notFound(ResumeDocumentNoun.Cv);
            const translationGroupId = crypto.randomUUID();
            const rows = await ctx.db
                .insert(resumeCv)
                .values(
                    sources.map((source) => {
                        const cv = parsedCv(source);
                        return {
                            document: cv.document,
                            locale: cv.locale,
                            title: copyTitle(cv.title),
                            translationGroupId,
                            userId,
                        };
                    }),
                )
                .returning(cvColumns);
            return rows.map((row) => parsedCv(row));
        }),
    get: rootProcedure
        .input(resumeDocumentIdSchema)
        .query(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .select(cvColumns)
                .from(resumeCv)
                .where(ownedBy(resumeCv, input.id, ctx.session.user.id))
                .limit(1);
            return parsedCv(row);
        }),
    list: rootProcedure.query(async ({ ctx }) => {
        const rows = await ctx.db
            .select(cvColumns)
            .from(resumeCv)
            .where(eq(resumeCv.userId, ctx.session.user.id))
            .orderBy(asc(resumeCv.createdAt), asc(resumeCv.id));
        return groupTranslations(
            rows.map((row) => ({
                ...row,
                document: cvDocumentSchema.safeParse(row.document).data ?? null,
            })),
        );
    }),
    update: rootProcedure
        .input(cvUpdateSchema)
        .mutation(async ({ ctx, input }) => {
            const [row] = await ctx.db
                .update(resumeCv)
                .set({
                    document: input.document,
                    title: input.title,
                    updatedAt: new Date(),
                })
                .where(ownedBy(resumeCv, input.id, ctx.session.user.id))
                .returning(cvColumns);
            return parsedCv(row);
        }),
});

export const resumeRouter = createTRPCRouter({
    coverLetters: coverLettersRouter,
    cvs: cvsRouter,
});
