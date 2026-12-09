import { Link, Text, View } from '@react-pdf/renderer';

import {
    type RichTextBlock,
    type RichTextDocument,
    type RichTextInline,
    type RichTextListItem,
    type RichTextMark,
    RichTextMarkType,
    RichTextNodeType,
} from '~/lib/schemas/richText';

import { styles } from './styles';

const BULLET_MARKER = '•';
const LINE_BREAK = '\n';
const FIRST_ORDERED_NUMBER = 1;

export interface RichTextPdfLayout {
    readonly list: PdfStyle;
    readonly listParagraph: PdfStyle;
    readonly paragraph: PdfStyle;
}

type PdfStyle = (typeof styles)[keyof typeof styles];

const LETTER_LAYOUT: RichTextPdfLayout = {
    list: styles.richTextList,
    listParagraph: styles.richTextTightParagraph,
    paragraph: styles.richTextParagraph,
};

export function RichTextPdf({
    document,
    layout = LETTER_LAYOUT,
    style,
}: {
    document: RichTextDocument;
    layout?: RichTextPdfLayout;
    style?: PdfStyle;
}) {
    return (
        <View style={style}>
            {document.content.map((block, index) => (
                <Block
                    block={block}
                    isNested={false}
                    key={index}
                    layout={layout}
                />
            ))}
        </View>
    );
}

function Block({
    block,
    isNested,
    layout,
}: {
    block: RichTextBlock;
    isNested: boolean;
    layout: RichTextPdfLayout;
}) {
    switch (block.type) {
        case RichTextNodeType.BulletList: {
            return (
                <List
                    isNested={isNested}
                    items={block.content}
                    layout={layout}
                    markerOf={() => BULLET_MARKER}
                />
            );
        }
        case RichTextNodeType.OrderedList: {
            const start = block.attrs?.start ?? FIRST_ORDERED_NUMBER;
            return (
                <List
                    isNested={isNested}
                    items={block.content}
                    layout={layout}
                    markerOf={(index) => `${String(start + index)}.`}
                />
            );
        }
        case RichTextNodeType.Paragraph: {
            return (
                <Text
                    style={isNested ? layout.listParagraph : layout.paragraph}
                >
                    {(block.content ?? []).map((inline, index) => (
                        <Inline inline={inline} key={index} />
                    ))}
                </Text>
            );
        }
    }
}

function Inline({ inline }: { inline: RichTextInline }) {
    switch (inline.type) {
        case RichTextNodeType.HardBreak: {
            return LINE_BREAK;
        }
        case RichTextNodeType.Text: {
            const marks = inline.marks ?? [];
            const style = marks.flatMap(markStyle);
            const link = marks.find(
                (mark) => mark.type === RichTextMarkType.Link,
            );
            return link === undefined ? (
                <Text style={style}>{inline.text}</Text>
            ) : (
                <Link
                    href={link.attrs.href}
                    style={[styles.linkText, ...style]}
                >
                    {inline.text}
                </Link>
            );
        }
    }
}

function List({
    isNested,
    items,
    layout,
    markerOf,
}: {
    isNested: boolean;
    items: readonly RichTextListItem[];
    layout: RichTextPdfLayout;
    markerOf: (index: number) => string;
}) {
    return (
        <View style={isNested ? undefined : layout.list}>
            {items.map((item, index) => (
                <View key={index} style={styles.richTextListItem}>
                    <Text style={styles.richTextListMarker}>
                        {markerOf(index)}
                    </Text>
                    <View style={styles.richTextListItemBody}>
                        {item.content.map((block, blockIndex) => (
                            <Block
                                block={block}
                                isNested
                                key={blockIndex}
                                layout={layout}
                            />
                        ))}
                    </View>
                </View>
            ))}
        </View>
    );
}

function markStyle(mark: RichTextMark): PdfStyle[] {
    switch (mark.type) {
        case RichTextMarkType.Bold: {
            return [styles.richTextBold];
        }
        case RichTextMarkType.Italic: {
            return [styles.richTextItalic];
        }
        case RichTextMarkType.Link: {
            return [];
        }
    }
}
