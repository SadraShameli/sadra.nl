import { renderToStream } from '@react-pdf/renderer';
import { and, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import path from 'node:path';
import { Readable } from 'node:stream';

import { type ResumePdfContent } from '~/app/(app)/profile/resume/_pdf/ResumeDocument';
import { resumePdfDocument } from '~/app/(app)/profile/resume/_pdf/resumePdfDocument';
import { isRoot } from '~/lib/auth/roles';
import { getServerSession } from '~/lib/auth/server';
import {
    contentDisposition,
    ContentDispositionType,
} from '~/lib/contentDisposition';
import { type Locale } from '~/lib/i18n/Locale';
import { ResumeFormat, ResumePdfKind } from '~/lib/resume';
import {
    coverLetterBodySchema,
    cvDocumentSchema,
    resumeNameSchema,
    resumeSearchSchema,
} from '~/lib/schemas/resume';
import { siteContent } from '~/lib/site/content';
import { db, resumeCoverLetter, resumeCv } from '~/server/db';

const PDF_EXTENSION = '.pdf';

type ResumePdf = {
    content: ResumePdfContent;
    locale: Locale;
    title: string;
};

export async function GET(
    request: Request,
    { params }: RouteContext<'/profile/resume/[name]/pdf'>,
) {
    const parsed = resumeNameSchema.safeParse(await params);
    if (!parsed.success) notFound();

    const requestUrl = new URL(request.url);
    const search = resumeSearchSchema.safeParse({
        cv: requestUrl.searchParams.get('cv') ?? undefined,
        download: requestUrl.searchParams.get('download') ?? undefined,
        letter: requestUrl.searchParams.get('letter') ?? undefined,
    });
    if (!search.success) notFound();
    const { cv, download, letter } = search.data;

    const session = await getServerSession();
    if (!session?.user.id || !isRoot(session.user.role)) notFound();

    let pdf: ResumePdf | undefined;
    if (cv !== undefined) pdf = await findCv(cv, session.user.id);
    else if (letter !== undefined)
        pdf = await findCoverLetter(letter, session.user.id);
    if (pdf === undefined) notFound();

    const format = new ResumeFormat(pdf.locale);
    const filename = path.format({
        ext: PDF_EXTENSION,
        name: format.fileTitle(
            siteContent.metaTitle,
            pdf.content.kind,
            pdf.title,
        ),
    });

    const stream = await renderToStream(
        await resumePdfDocument(pdf.content, format),
    );

    return new Response(Readable.toWeb(stream), {
        headers: {
            'cache-control': 'private, no-store',
            'content-disposition': contentDisposition(
                download
                    ? ContentDispositionType.Attachment
                    : ContentDispositionType.Inline,
                filename,
            ),
            'content-type': 'application/pdf',
        },
    });
}

async function findCoverLetter(
    id: string,
    userId: string,
): Promise<ResumePdf | undefined> {
    const [row] = await db
        .select({
            body: resumeCoverLetter.body,
            locale: resumeCoverLetter.locale,
            title: resumeCoverLetter.title,
        })
        .from(resumeCoverLetter)
        .where(
            and(
                eq(resumeCoverLetter.id, id),
                eq(resumeCoverLetter.userId, userId),
            ),
        )
        .limit(1);
    return (
        row && {
            content: {
                body: coverLetterBodySchema.parse(row.body),
                kind: ResumePdfKind.CoverLetter,
            },
            locale: row.locale,
            title: row.title,
        }
    );
}

async function findCv(
    id: string,
    userId: string,
): Promise<ResumePdf | undefined> {
    const [row] = await db
        .select({
            document: resumeCv.document,
            locale: resumeCv.locale,
            title: resumeCv.title,
        })
        .from(resumeCv)
        .where(and(eq(resumeCv.id, id), eq(resumeCv.userId, userId)))
        .limit(1);
    return (
        row && {
            content: {
                cv: cvDocumentSchema.parse(row.document),
                kind: ResumePdfKind.Cv,
            },
            locale: row.locale,
            title: row.title,
        }
    );
}
