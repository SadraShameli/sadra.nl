import { type AnyExtension } from '@tiptap/core';
import { StarterKit } from '@tiptap/starter-kit';

import { isAllowedRichTextHref } from '~/lib/schemas/richText';

export const RICH_TEXT_EXTENSIONS: AnyExtension[] = [
    StarterKit.configure({
        blockquote: false,
        code: false,
        codeBlock: false,
        heading: false,
        horizontalRule: false,
        link: {
            autolink: true,
            defaultProtocol: 'https',
            isAllowedUri: isAllowedRichTextHref,
            openOnClick: false,
        },
        strike: false,
        trailingNode: false,
        underline: false,
    }),
];
