'use client';

import {
    Editor,
    EditorBlock,
    EditorContent,
    EditorLink,
    EditorMark,
    EditorRedo,
    EditorToolbar,
    EditorToolbarSeparator,
    EditorUndo,
} from '~/components/ui/editor';
import { RICH_TEXT_EXTENSIONS } from '~/lib/richTextExtensions';
import {
    type RichTextDocument,
    richTextDocumentSchema,
} from '~/lib/schemas/richText';
import { cn } from '~/lib/utilities';

export function RichTextEditor({
    className,
    contentClassName,
    isInvalid,
    labelId,
    onChange,
    placeholder,
    value,
}: {
    className?: string;
    contentClassName?: string;
    isInvalid: boolean;
    labelId: string;
    onChange: (value: RichTextDocument) => void;
    placeholder?: string;
    value: RichTextDocument;
}) {
    return (
        <Editor
            className={className}
            defaultValue={value}
            format="json"
            onValueChange={(next) =>
                onChange(richTextDocumentSchema.parse(next))
            }
            placeholder={placeholder}
            schemaExtensions={RICH_TEXT_EXTENSIONS}
        >
            <EditorToolbar>
                <EditorMark mark="bold" />
                <EditorMark mark="italic" />
                <EditorLink />
                <EditorToolbarSeparator />
                <EditorBlock block="bulletList" />
                <EditorBlock block="orderedList" />
                <EditorToolbarSeparator />
                <EditorUndo />
                <EditorRedo />
            </EditorToolbar>
            <EditorContent
                aria-invalid={isInvalid}
                aria-labelledby={labelId}
                className={cn('min-h-0', contentClassName)}
            />
        </Editor>
    );
}
