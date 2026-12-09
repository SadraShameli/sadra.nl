import { Editor, getSchema } from '@tiptap/core';
import { describe, expect, it } from 'vitest';

import { RICH_TEXT_EXTENSIONS } from '~/lib/richTextExtensions';
import {
    richTextDocumentSchema,
    RichTextMarkType,
    RichTextNodeType,
} from '~/lib/schemas/richText';

const PASTED_HTML = [
    '<h1>Heading</h1>',
    '<p>Plain <strong>bold</strong> <em>italic</em> <s>struck</s> <code>code</code></p>',
    '<p><a href="https://sadra.nl">site</a> <a href="javascript:alert(1)">script</a> <a href="mailto:a@b.nl">mail</a></p>',
    '<p>Kind regards,<br>Sadra</p>',
    '<p></p>',
    '<blockquote><p>Quote</p></blockquote>',
    '<pre><code>block</code></pre>',
    '<ul><li><p>One</p><ul><li><p>Nested</p></li></ul></li></ul>',
    '<ol start="3"><li><p>Three</p></li></ol>',
    '<hr>',
].join('');

describe('RICH_TEXT_EXTENSIONS', () => {
    it('builds exactly the nodes and marks the schema stores', () => {
        const schema = getSchema(RICH_TEXT_EXTENSIONS);

        expect(new Set(Object.keys(schema.nodes))).toEqual(
            new Set(Object.values(RichTextNodeType)),
        );
        expect(new Set(Object.keys(schema.marks))).toEqual(
            new Set(Object.values(RichTextMarkType)),
        );
    });

    it('turns any pasted content into a document the schema accepts and the editor loads back', () => {
        const editor = new Editor({
            content: PASTED_HTML,
            extensions: RICH_TEXT_EXTENSIONS,
        });

        try {
            const parsed = richTextDocumentSchema.parse(editor.getJSON());

            expect(() =>
                editor.schema.nodeFromJSON(parsed).check(),
            ).not.toThrow();
            expect(JSON.stringify(parsed)).not.toContain('javascript:');
            expect(JSON.stringify(parsed)).toContain('mailto:a@b.nl');
        } finally {
            editor.destroy();
        }
    });
});
