import { pdf } from '@react-pdf/renderer';
import { getDocumentProxy } from 'unpdf';

import { resumePdfDocument } from '~/app/(app)/profile/resume/_pdf/resumePdfDocument';
import { type Locale } from '~/lib/i18n/Locale';
import { ResumeFormat, ResumePdfKind } from '~/lib/resume';
import { type CvDocument } from '~/lib/schemas/resume';

const PAGE_HORIZONTAL_PADDING = 36;
const EDGE_TOLERANCE = 0.01;

export interface PdfLayout {
    readonly pageBottoms: readonly PdfTextRun[];
    readonly pageCount: number;
    readonly pageWidth: number;
    readonly rightEdges: readonly number[];
}

interface PdfTextRun {
    readonly text: string;
    readonly y: number;
}

export async function pdfLayout(buffer: Buffer): Promise<PdfLayout> {
    const proxy = await getDocumentProxy(new Uint8Array(buffer));
    const pages = await Promise.all(
        Array.from({ length: proxy.numPages }, (_, index) =>
            proxy.getPage(index + 1),
        ),
    );
    const contents = await Promise.all(
        pages.map((page) => page.getTextContent()),
    );
    const firstPage = pages[0];
    if (firstPage === undefined) throw new Error('The PDF has no pages');
    const pageTexts = contents.map(({ items }) =>
        items
            .filter((item) => 'transform' in item)
            .filter((item) => item.str.trim() !== ''),
    );
    return {
        pageBottoms: pageTexts.map((texts) =>
            texts
                .map((item) => ({
                    text: item.str,
                    y: Number(item.transform[5]),
                }))
                .reduce((lowest, run) => (run.y < lowest.y ? run : lowest)),
        ),
        pageCount: proxy.numPages,
        pageWidth: firstPage.getViewport({ scale: 1 }).width,
        rightEdges: pageTexts.flatMap((texts) =>
            texts.map((item) => Number(item.transform[4]) + item.width),
        ),
    };
}

export async function renderCvPdf(
    document: CvDocument,
    locale: Locale,
): Promise<Buffer> {
    const rendered = await resumePdfDocument(
        { cv: document, kind: ResumePdfKind.Cv },
        new ResumeFormat(locale),
    );
    const stream = await pdf(rendered).toBuffer();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

export function textPastRightMargin({
    pageWidth,
    rightEdges,
}: PdfLayout): number[] {
    const margin = pageWidth - PAGE_HORIZONTAL_PADDING + EDGE_TOLERANCE;
    return rightEdges.filter((edge) => edge > margin);
}
