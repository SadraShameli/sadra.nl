import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

export enum RichTextLinkProtocol {
    Http = 'http:',
    Https = 'https:',
    Mailto = 'mailto:',
}

export enum RichTextMarkType {
    Bold = 'bold',
    Italic = 'italic',
    Link = 'link',
}

export enum RichTextNodeType {
    BulletList = 'bulletList',
    Doc = 'doc',
    HardBreak = 'hardBreak',
    ListItem = 'listItem',
    OrderedList = 'orderedList',
    Paragraph = 'paragraph',
    Text = 'text',
}

const LINK_PROTOCOLS: ReadonlySet<string> = new Set(
    Object.values(RichTextLinkProtocol),
);

export function isAllowedRichTextHref(href: string): boolean {
    return URL.canParse(href) && LINK_PROTOCOLS.has(new URL(href).protocol);
}

const richTextHrefSchema = z
    .string()
    .refine(isAllowedRichTextHref, errorText('resume.linkProtocol'));

const richTextLinkMarkSchema = z.object({
    attrs: z.object({ href: richTextHrefSchema }),
    type: z.literal(RichTextMarkType.Link),
});

const richTextMarkSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal(RichTextMarkType.Bold) }),
    z.object({ type: z.literal(RichTextMarkType.Italic) }),
    richTextLinkMarkSchema,
]);

const richTextMarksSchema = z
    .array(richTextMarkSchema)
    .max(Object.values(RichTextMarkType).length)
    .optional();

const richTextInlineSchema = z.discriminatedUnion('type', [
    z.object({
        marks: richTextMarksSchema,
        text: z.string().min(1),
        type: z.literal(RichTextNodeType.Text),
    }),
    z.object({
        marks: richTextMarksSchema,
        type: z.literal(RichTextNodeType.HardBreak),
    }),
]);

const richTextParagraphSchema = z.object({
    content: z.array(richTextInlineSchema).optional(),
    type: z.literal(RichTextNodeType.Paragraph),
});

const richTextListItemSchema = z.object({
    get content(): z.ZodTuple<
        [typeof richTextParagraphSchema],
        typeof richTextBlockSchema
    > {
        return z.tuple([richTextParagraphSchema], richTextBlockSchema);
    },
    type: z.literal(RichTextNodeType.ListItem),
});

const richTextListItemsSchema = z.array(richTextListItemSchema).min(1);

const richTextBulletListSchema = z.object({
    content: richTextListItemsSchema,
    type: z.literal(RichTextNodeType.BulletList),
});

const richTextOrderedListSchema = z.object({
    attrs: z.object({ start: z.number().int().min(0) }).optional(),
    content: richTextListItemsSchema,
    type: z.literal(RichTextNodeType.OrderedList),
});

const richTextBlockSchema = z.discriminatedUnion('type', [
    richTextParagraphSchema,
    richTextBulletListSchema,
    richTextOrderedListSchema,
]);

export const richTextDocumentSchema = z.object({
    content: z.array(richTextBlockSchema).min(1),
    type: z.literal(RichTextNodeType.Doc),
});

export type RichTextBlock = z.infer<typeof richTextBlockSchema>;
export type RichTextDocument = z.infer<typeof richTextDocumentSchema>;
export type RichTextInline = z.infer<typeof richTextInlineSchema>;
export type RichTextListItem = z.infer<typeof richTextListItemSchema>;
export type RichTextMark = z.infer<typeof richTextMarkSchema>;

const BLOCK_SEPARATOR = '\n';

export function isRichTextBlank(document: RichTextDocument): boolean {
    return richTextPlainText(document).trim() === '';
}

export function plainRichTextDocument(text: string): RichTextDocument {
    return richTextDocument(
        text === ''
            ? richTextParagraph()
            : richTextParagraph(richTextText(text)),
    );
}

export function richTextDocument(
    ...blocks: [RichTextBlock, ...RichTextBlock[]]
): RichTextDocument {
    return { content: blocks, type: RichTextNodeType.Doc };
}

export function richTextParagraph(...content: RichTextInline[]): RichTextBlock {
    return content.length === 0
        ? { type: RichTextNodeType.Paragraph }
        : { content, type: RichTextNodeType.Paragraph };
}

export function richTextPlainText(document: RichTextDocument): string {
    return blocksPlainText(document.content);
}

export function richTextText(text: string): RichTextInline {
    return { text, type: RichTextNodeType.Text };
}

export function richTextWithin(max: number, message: string) {
    return richTextDocumentSchema.refine(
        (document) => richTextPlainText(document).length <= max,
        message,
    );
}

function blockPlainText(block: RichTextBlock): string {
    switch (block.type) {
        case RichTextNodeType.BulletList:
        case RichTextNodeType.OrderedList: {
            return block.content
                .map((item) => blocksPlainText(item.content))
                .join(BLOCK_SEPARATOR);
        }
        case RichTextNodeType.Paragraph: {
            return (block.content ?? []).map(inlinePlainText).join('');
        }
    }
}

function blocksPlainText(blocks: readonly RichTextBlock[]): string {
    return blocks.map(blockPlainText).join(BLOCK_SEPARATOR);
}

function inlinePlainText(inline: RichTextInline): string {
    switch (inline.type) {
        case RichTextNodeType.HardBreak: {
            return BLOCK_SEPARATOR;
        }
        case RichTextNodeType.Text: {
            return inline.text;
        }
    }
}
