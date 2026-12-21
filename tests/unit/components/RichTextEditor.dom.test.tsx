import { type TiptapEditorHTMLElement } from '@tiptap/core';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RichTextEditor } from '~/components/RichTextEditor';
import {
    type RichTextDocument,
    richTextDocumentSchema,
    RichTextMarkType,
    RichTextNodeType,
} from '~/lib/schemas/richText';

const WORD = 'Portfolio';

const LETTER: RichTextDocument = {
    content: [
        {
            content: [{ text: WORD, type: RichTextNodeType.Text }],
            type: RichTextNodeType.Paragraph,
        },
    ],
    type: RichTextNodeType.Doc,
};

describe('RichTextEditor', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    async function linkWordInsideForm(
        onChange: (value: RichTextDocument) => void,
        onFormSubmit: () => void,
    ) {
        await act(async () => {
            root.render(
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        onFormSubmit();
                    }}
                >
                    <RichTextEditor
                        isInvalid={false}
                        labelId="letter"
                        onChange={onChange}
                        value={LETTER}
                    />
                </form>,
            );
        });
        await act(
            () =>
                new Promise((resolve) => {
                    setTimeout(resolve, 0);
                }),
        );

        const editor =
            container.querySelector<TiptapEditorHTMLElement>(
                '[contenteditable]',
            )?.editor;
        act(() => {
            editor?.commands.setTextSelection({ from: 1, to: WORD.length + 1 });
        });
        act(() => {
            container
                .querySelector<HTMLButtonElement>('[data-slot="editor-link"]')
                ?.click();
        });
        const input = document.querySelector<HTMLInputElement>(
            '[data-slot="editor-link-content"] input',
        );
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', 'sadra.nl', input);
            input?.dispatchEvent(new Event('input', { bubbles: true }));
        });
        act(() => {
            input?.form?.requestSubmit();
        });
    }

    it('links the selected words to the web address typed in the link popover', async () => {
        const onChange = vi.fn<(value: RichTextDocument) => void>();
        await linkWordInsideForm(onChange, vi.fn());

        const saved = richTextDocumentSchema.parse(onChange.mock.lastCall?.[0]);
        expect(saved.content).toEqual([
            {
                content: [
                    {
                        marks: [
                            {
                                attrs: { href: 'https://sadra.nl' },
                                type: RichTextMarkType.Link,
                            },
                        ],
                        text: WORD,
                        type: RichTextNodeType.Text,
                    },
                ],
                type: RichTextNodeType.Paragraph,
            },
        ]);
    });

    it('applies a link without submitting the form the editor sits in', async () => {
        const onFormSubmit = vi.fn();
        await linkWordInsideForm(vi.fn(), onFormSubmit);

        expect(onFormSubmit).not.toHaveBeenCalled();
    });
});
