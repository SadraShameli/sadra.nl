import { describe, expect, it } from 'vitest';

import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import {
    isAllowedRichTextHref,
    isRichTextBlank,
    plainRichTextDocument,
    type RichTextDocument,
    richTextDocumentSchema,
    RichTextMarkType,
    RichTextNodeType,
    richTextPlainText,
    richTextWithin,
} from '~/lib/schemas/richText';

const SIGN_OFF: RichTextDocument = {
    content: [
        {
            content: [{ text: 'Dear team,', type: RichTextNodeType.Text }],
            type: RichTextNodeType.Paragraph,
        },
        {
            content: [
                {
                    content: [
                        {
                            content: [
                                {
                                    marks: [{ type: RichTextMarkType.Bold }],
                                    text: 'First',
                                    type: RichTextNodeType.Text,
                                },
                            ],
                            type: RichTextNodeType.Paragraph,
                        },
                    ],
                    type: RichTextNodeType.ListItem,
                },
            ],
            type: RichTextNodeType.BulletList,
        },
        {
            content: [
                { text: 'Kind regards,', type: RichTextNodeType.Text },
                { type: RichTextNodeType.HardBreak },
                { text: 'Sadra', type: RichTextNodeType.Text },
            ],
            type: RichTextNodeType.Paragraph,
        },
    ],
    type: RichTextNodeType.Doc,
};

describe('richTextPlainText', () => {
    it('puts blocks and hard breaks on their own lines', () => {
        expect(richTextPlainText(SIGN_OFF)).toBe(
            'Dear team,\nFirst\nKind regards,\nSadra',
        );
    });

    it('reads an empty editor as no text', () => {
        expect(
            richTextPlainText({
                content: [{ type: RichTextNodeType.Paragraph }],
                type: RichTextNodeType.Doc,
            }),
        ).toBe('');
    });
});

describe('isAllowedRichTextHref', () => {
    it('allows web and email links only', () => {
        expect(isAllowedRichTextHref('https://sadra.nl')).toBe(true);
        expect(isAllowedRichTextHref('mailto:a@b.nl')).toBe(true);
        expect(isAllowedRichTextHref('javascript:alert(1)')).toBe(false);
        expect(isAllowedRichTextHref('ftp://sadra.nl')).toBe(false);
        expect(isAllowedRichTextHref('/relative')).toBe(false);
    });
});

describe('richTextDocumentSchema', () => {
    it('accepts the nodes the editor stores', () => {
        expect(richTextDocumentSchema.parse(SIGN_OFF)).toEqual(SIGN_OFF);
    });

    it('drops link attributes it does not store', () => {
        const parsed = richTextDocumentSchema.parse({
            content: [
                {
                    content: [
                        {
                            marks: [
                                {
                                    attrs: {
                                        class: null,
                                        href: 'https://sadra.nl',
                                        rel: 'noopener noreferrer nofollow',
                                        target: '_blank',
                                    },
                                    type: RichTextMarkType.Link,
                                },
                            ],
                            text: 'sadra.nl',
                            type: RichTextNodeType.Text,
                        },
                    ],
                    type: RichTextNodeType.Paragraph,
                },
            ],
            type: RichTextNodeType.Doc,
        });

        expect(parsed.content[0]).toEqual({
            content: [
                {
                    marks: [
                        {
                            attrs: { href: 'https://sadra.nl' },
                            type: RichTextMarkType.Link,
                        },
                    ],
                    text: 'sadra.nl',
                    type: RichTextNodeType.Text,
                },
            ],
            type: RichTextNodeType.Paragraph,
        });
    });

    it('rejects nodes the PDF cannot draw', () => {
        expect(
            richTextDocumentSchema.safeParse({
                content: [
                    {
                        attrs: { level: 1 },
                        content: [{ text: 'Title', type: 'text' }],
                        type: 'heading',
                    },
                ],
                type: RichTextNodeType.Doc,
            }).success,
        ).toBe(false);
    });

    it('rejects a list item that does not start with a paragraph', () => {
        expect(
            richTextDocumentSchema.safeParse({
                content: [
                    {
                        content: [
                            {
                                content: [
                                    {
                                        content: [],
                                        type: RichTextNodeType.BulletList,
                                    },
                                ],
                                type: RichTextNodeType.ListItem,
                            },
                        ],
                        type: RichTextNodeType.BulletList,
                    },
                ],
                type: RichTextNodeType.Doc,
            }).success,
        ).toBe(false);
    });

    it('rejects a link to a script', () => {
        expect(
            richTextDocumentSchema.safeParse({
                content: [
                    {
                        content: [
                            {
                                marks: [
                                    {
                                        attrs: { href: 'javascript:alert(1)' },
                                        type: RichTextMarkType.Link,
                                    },
                                ],
                                text: 'click',
                                type: RichTextNodeType.Text,
                            },
                        ],
                        type: RichTextNodeType.Paragraph,
                    },
                ],
                type: RichTextNodeType.Doc,
            }).success,
        ).toBe(false);
    });
});

describe('plainRichTextDocument', () => {
    it('stores text as one paragraph the schema accepts, and no text as an empty editor', () => {
        expect(
            richTextDocumentSchema.parse(plainRichTextDocument('Hi')),
        ).toEqual({
            content: [
                {
                    content: [{ text: 'Hi', type: RichTextNodeType.Text }],
                    type: RichTextNodeType.Paragraph,
                },
            ],
            type: RichTextNodeType.Doc,
        });
        expect(richTextDocumentSchema.parse(plainRichTextDocument(''))).toEqual(
            {
                content: [{ type: RichTextNodeType.Paragraph }],
                type: RichTextNodeType.Doc,
            },
        );
    });
});

describe('isRichTextBlank', () => {
    it('treats a document of only whitespace as blank', () => {
        expect(isRichTextBlank(plainRichTextDocument(''))).toBe(true);
        expect(isRichTextBlank(plainRichTextDocument(' \t '))).toBe(true);
        expect(isRichTextBlank(SIGN_OFF)).toBe(false);
    });
});

describe('richTextWithin', () => {
    it('caps the visible text, not the stored markup', () => {
        const schema = richTextWithin(
            5,
            errorText('resume.summaryTooLong', { max: 5 }),
        );

        expect(schema.safeParse(plainRichTextDocument('12345')).success).toBe(
            true,
        );
        const [issue] =
            schema.safeParse(plainRichTextDocument('123456')).error?.issues ??
            [];
        expect(errorTextIn(Locale.English)(issue?.message ?? '')).toBe(
            'Keep the summary under 5 characters',
        );
    });
});
