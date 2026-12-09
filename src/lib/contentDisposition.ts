import { create } from 'content-disposition';
import path from 'node:path';
import sanitizeFilename from 'sanitize-filename';

const FILENAME_MAX_BYTES = 255;

export enum ContentDispositionType {
    Attachment = 'attachment',
    Inline = 'inline',
}

export function contentDisposition(
    type: ContentDispositionType,
    requestedFilename: string,
): string {
    const extension = sanitizeFilename(path.extname(requestedFilename));
    const name = fitUtf8Bytes(
        sanitizeFilename(path.basename(requestedFilename, extension)),
        FILENAME_MAX_BYTES - utf8Length(extension),
    );
    return create(sanitizeFilename(`${name}${extension}`), { type });
}

function fitUtf8Bytes(text: string, maxBytes: number): string {
    const segments = new Intl.Segmenter().segment(text);
    let fitted = '';
    for (const { segment } of segments) {
        if (utf8Length(fitted + segment) > maxBytes) break;
        fitted += segment;
    }
    return fitted;
}

function utf8Length(text: string): number {
    return new TextEncoder().encode(text).length;
}
