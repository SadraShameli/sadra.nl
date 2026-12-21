import { parse } from 'content-disposition';
import { describe, expect, it } from 'vitest';

import {
    contentDisposition,
    ContentDispositionType,
} from '~/lib/contentDisposition';

describe('contentDisposition', () => {
    it('keeps a plain ASCII name as is', () => {
        expect(
            contentDisposition(
                ContentDispositionType.Attachment,
                'Sadra Shameli - Trading CV.pdf',
            ),
        ).toBe('attachment; filename="Sadra Shameli - Trading CV.pdf"');
    });

    it('sends a UTF-8 name next to an ASCII fallback a header accepts', () => {
        const header = contentDisposition(
            ContentDispositionType.Inline,
            'Café “Acme” Ma’s role.pdf',
        );

        expect(header).toBe(
            `inline; filename="Caf? ?Acme? Ma?s role.pdf"; filename*=UTF-8''Caf%C3%A9%20%E2%80%9CAcme%E2%80%9D%20Ma%E2%80%99s%20role.pdf`,
        );
        expect(
            () => new Headers({ 'content-disposition': header }),
        ).not.toThrow();
    });

    it('drops characters a file system rejects', () => {
        expect(
            contentDisposition(
                ContentDispositionType.Attachment,
                String.raw`A "b" \c (d).pdf`,
            ),
        ).toBe('attachment; filename="A b c (d).pdf"');
    });

    it('drops a title colon', () => {
        expect(
            contentDisposition(
                ContentDispositionType.Attachment,
                'Cover Letter - Acme: Back-End Developer.pdf',
            ),
        ).toBe(
            'attachment; filename="Cover Letter - Acme Back-End Developer.pdf"',
        );
    });

    it('keeps the extension when a long multi-byte name is cut to the file system limit', () => {
        const header = contentDisposition(
            ContentDispositionType.Attachment,
            `Sadra Shameli - Curriculum vitae - ${'Ж'.repeat(120)}.pdf`,
        );
        const { filename } = parse(header).parameters;

        expect(filename).toMatch(/Ж\.pdf$/);
        expect(new TextEncoder().encode(filename).length).toBeLessThanOrEqual(
            255,
        );
    });
});
