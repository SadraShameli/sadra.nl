'use client';

import { useIsoLayoutEffect } from '@base-ui/utils/useIsoLayoutEffect';
import { useMergedRefs } from '@base-ui/utils/useMergedRefs';
import { useValueAsRef } from '@base-ui/utils/useValueAsRef';
import {
    autoUpdate,
    flip,
    hide,
    offset,
    shift,
    useFloating,
} from '@floating-ui/react-dom';
import { Slot } from '@radix-ui/react-slot';
import {
    type AnyExtension,
    type ChainedCommands,
    Extension,
    type JSONContent,
    posToDOMRect,
    type Range,
    type Editor as TiptapEditor,
} from '@tiptap/core';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import {
    NodeSelection,
    Plugin,
    PluginKey,
    TextSelection,
    type Transaction,
} from '@tiptap/pm/state';
import {
    EditorContent as EditorContentPrimitive,
    useEditor,
    useEditorState,
} from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { exitSuggestion, Suggestion } from '@tiptap/suggestion';
import {
    BoldIcon,
    CodeIcon,
    CornerDownLeftIcon,
    Heading1Icon,
    Heading2Icon,
    Heading3Icon,
    ItalicIcon,
    LinkIcon,
    ListIcon,
    ListOrderedIcon,
    ListTodoIcon,
    type LucideProps,
    MinusIcon,
    PilcrowIcon,
    Redo2Icon,
    SquareCodeIcon,
    StrikethroughIcon,
    TextQuoteIcon,
    UnderlineIcon,
    Undo2Icon,
    UnlinkIcon,
} from 'lucide-react';
import * as React from 'react';
import * as ReactDOM from 'react-dom';

import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { Separator } from '~/components/ui/separator';
import { cn } from '~/lib/utilities';

const ROOT_NAME = 'Editor';
const CONTENT_NAME = 'EditorContent';
const TOOLBAR_NAME = 'EditorToolbar';
const MARK_NAME = 'EditorMark';
const BLOCK_NAME = 'EditorBlock';
const BLOCK_SELECT_NAME = 'EditorBlockSelect';
const LINK_NAME = 'EditorLink';
const UNDO_NAME = 'EditorUndo';
const REDO_NAME = 'EditorRedo';
const BUBBLE_MENU_NAME = 'EditorBubbleMenu';
const SLASH_MENU_NAME = 'EditorSlashMenu';
const SLASH_MENU_ITEM_NAME = 'EditorSlashMenuItem';
const CHARACTER_COUNT_NAME = 'EditorCharacterCount';

const BLOCKS = [
    'paragraph',
    'heading1',
    'heading2',
    'heading3',
    'bulletList',
    'orderedList',
    'taskList',
    'blockquote',
    'codeBlock',
] as const;

type Align = 'center' | 'end' | 'start';
interface DivProps extends React.ComponentProps<'div'> {
    asChild?: boolean;
}
type EditorBlockType = (typeof BLOCKS)[number];

type EditorFormat = keyof EditorValueMap;
type EditorMarkType = 'bold' | 'code' | 'italic' | 'strike' | 'underline';
type EditorValue = EditorValueMap[EditorFormat];
interface EditorValueMap {
    html: string;
    json: JSONContent;
    markdown: string;
}

type Side = 'bottom' | 'left' | 'right' | 'top';

const SIDES: Side[] = ['bottom', 'left', 'right', 'top'];

const VALUE_READERS: {
    [Format in EditorFormat]: (editor: TiptapEditor) => EditorValueMap[Format];
} = {
    html: (editor) => (editor.isEmpty ? '' : editor.getHTML()),
    json: (editor) => editor.getJSON(),
    markdown: (editor) => editor.getMarkdown().trimEnd(),
};

const DEFAULT_SCHEMA_EXTENSIONS: AnyExtension[] = [
    StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
            autolink: true,
            defaultProtocol: 'https',
            openOnClick: false,
        },
        trailingNode: false,
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
];

const DEFAULT_LABELS = {
    applyLink: 'Apply link',
    blockquote: 'Quote',
    blockType: 'Block type',
    bold: 'Bold',
    bulletList: 'Bullet list',
    code: 'Code',
    codeBlock: 'Code block',
    commands: 'Commands',
    content: 'Editor',
    heading1: 'Heading 1',
    heading2: 'Heading 2',
    heading3: 'Heading 3',
    horizontalRule: 'Divider',
    italic: 'Italic',
    link: 'Link',
    linkPlaceholder: 'Paste a link',
    linkUrl: 'URL',
    noResults: 'No results',
    orderedList: 'Numbered list',
    paragraph: 'Text',
    redo: 'Redo',
    removeLink: 'Remove link',
    strike: 'Strikethrough',
    taskList: 'Task list',
    toolbar: 'Formatting',
    underline: 'Underline',
    undo: 'Undo',
};

type EditorLabels = typeof DEFAULT_LABELS;

const BLOCK_COMMANDS: Record<
    EditorBlockType,
    {
        isActive: (editor: TiptapEditor) => boolean;
        set: (chain: ChainedCommands) => ChainedCommands;
        toggle: (chain: ChainedCommands) => ChainedCommands;
    }
> = {
    blockquote: {
        isActive: (editor) => editor.isActive('blockquote'),
        set: (chain) => chain.clearNodes().setBlockquote(),
        toggle: (chain) => chain.toggleBlockquote(),
    },
    bulletList: {
        isActive: (editor) => editor.isActive('bulletList'),
        set: (chain) => chain.clearNodes().toggleBulletList(),
        toggle: (chain) => chain.toggleBulletList(),
    },
    codeBlock: {
        isActive: (editor) => editor.isActive('codeBlock'),
        set: (chain) => chain.clearNodes().setCodeBlock(),
        toggle: (chain) => chain.toggleCodeBlock(),
    },
    heading1: {
        isActive: (editor) => editor.isActive('heading', { level: 1 }),
        set: (chain) => chain.clearNodes().setHeading({ level: 1 }),
        toggle: (chain) => chain.toggleHeading({ level: 1 }),
    },
    heading2: {
        isActive: (editor) => editor.isActive('heading', { level: 2 }),
        set: (chain) => chain.clearNodes().setHeading({ level: 2 }),
        toggle: (chain) => chain.toggleHeading({ level: 2 }),
    },
    heading3: {
        isActive: (editor) => editor.isActive('heading', { level: 3 }),
        set: (chain) => chain.clearNodes().setHeading({ level: 3 }),
        toggle: (chain) => chain.toggleHeading({ level: 3 }),
    },
    orderedList: {
        isActive: (editor) => editor.isActive('orderedList'),
        set: (chain) => chain.clearNodes().toggleOrderedList(),
        toggle: (chain) => chain.toggleOrderedList(),
    },
    paragraph: {
        isActive: (editor) => editor.isActive('paragraph'),
        set: (chain) => chain.clearNodes(),
        toggle: (chain) => chain.clearNodes(),
    },
    taskList: {
        isActive: (editor) => editor.isActive('taskList'),
        set: (chain) => chain.clearNodes().toggleTaskList(),
        toggle: (chain) => chain.toggleTaskList(),
    },
};

const BLOCK_PRIORITY: EditorBlockType[] = [
    'codeBlock',
    'taskList',
    'orderedList',
    'bulletList',
    'blockquote',
    'heading1',
    'heading2',
    'heading3',
    'paragraph',
];

interface EditorContextValue {
    editable: boolean;
    editor: null | TiptapEditor;
    instance: null | TiptapEditor;
    labels: EditorLabels;
    limit?: number;
    linkOpeners: Set<() => LinkOpenResult>;
}

type LinkOpenResult = 'absent' | 'disabled' | 'opened';

function EditorIcon({
    name,
    ...props
}: LucideProps & {
    name: 'horizontalRule' | EditorBlockType | EditorMarkType;
}) {
    switch (name) {
        case 'blockquote': {
            return <TextQuoteIcon {...props} />;
        }
        case 'bold': {
            return <BoldIcon {...props} />;
        }
        case 'bulletList': {
            return <ListIcon {...props} />;
        }
        case 'code': {
            return <CodeIcon {...props} />;
        }
        case 'codeBlock': {
            return <SquareCodeIcon {...props} />;
        }
        case 'heading1': {
            return <Heading1Icon {...props} />;
        }
        case 'heading2': {
            return <Heading2Icon {...props} />;
        }
        case 'heading3': {
            return <Heading3Icon {...props} />;
        }
        case 'horizontalRule': {
            return <MinusIcon {...props} />;
        }
        case 'italic': {
            return <ItalicIcon {...props} />;
        }
        case 'orderedList': {
            return <ListOrderedIcon {...props} />;
        }
        case 'paragraph': {
            return <PilcrowIcon {...props} />;
        }
        case 'strike': {
            return <StrikethroughIcon {...props} />;
        }
        case 'taskList': {
            return <ListTodoIcon {...props} />;
        }
        case 'underline': {
            return <UnderlineIcon {...props} />;
        }
    }
}

function getCurrentBlock(editor: TiptapEditor) {
    return BLOCK_PRIORITY.find((block) =>
        BLOCK_COMMANDS[block].isActive(editor),
    );
}

function isSameValue(a: EditorValue | undefined, b: EditorValue) {
    if (a === b) return true;
    if (typeof a === 'object' && typeof b === 'object') {
        return JSON.stringify(a) === JSON.stringify(b);
    }
    return false;
}

function moveCaretPastLink(tr: Transaction) {
    tr.setSelection(TextSelection.create(tr.doc, tr.selection.to));
    const link = tr.doc.type.schema.marks.link;
    if (link) tr.removeStoredMark(link);
}

function normalizeHref(href: string) {
    if (/^[^\s/:@]+@[^\s/:@]+\.[^\s/:@]+$/.test(href)) return `mailto:${href}`;
    if (/^(localhost|[\w-]+(\.[\w-]+)+):\d/i.test(href))
        return `https://${href}`;
    return /^([a-z][\w+.-]*:|[/#?])/i.test(href) ? href : `https://${href}`;
}

function setOrRemoveAttribute(
    element: Element,
    name: string,
    value: string | undefined,
) {
    if (value === undefined) {
        element.removeAttribute(name);
        return;
    }
    element.setAttribute(name, value);
}

const EditorContext = React.createContext<EditorContextValue | null>(null);

interface EditorProps<TFormat extends EditorFormat> extends Omit<
    DivProps,
    'defaultValue'
> {
    autoFocus?: boolean;
    defaultValue?: EditorValueMap[TFormat];
    disabled?: boolean;
    extensions?: AnyExtension[];
    format: TFormat;
    labels?: Partial<EditorLabels>;
    limit?: number;
    onValueChange?: (value: EditorValueMap[TFormat]) => void;
    placeholder?: string;
    readOnly?: boolean;
    schemaExtensions?: AnyExtension[];
    value?: EditorValueMap[TFormat];
}

function Editor<TFormat extends EditorFormat>({
    asChild,
    autoFocus = false,
    className,
    defaultValue,
    disabled = false,
    extensions = [],
    format,
    labels: labelsProp,
    limit,
    onValueChange,
    placeholder,
    readOnly = false,
    schemaExtensions = DEFAULT_SCHEMA_EXTENSIONS,
    value: valueProp,
    ...props
}: EditorProps<TFormat>) {
    const isEditable = !disabled && !readOnly;
    const [initialValue] = React.useState(() => valueProp ?? defaultValue);
    const [isControlled] = React.useState(valueProp !== undefined);
    const [revision, setRevision] = React.useState(0);
    const valueRef = React.useRef<EditorValue | undefined>(initialValue);
    const linkOpeners = React.useMemo(
        () => new Set<() => LinkOpenResult>(),
        [],
    );
    const [initialLimit] = React.useState(limit);
    const propsRef = useValueAsRef({
        isControlled,
        onValueChange,
        placeholder,
        readValue: VALUE_READERS[format],
    });

    const editor = useEditor(
        {
            autofocus: autoFocus,
            content: initialValue,
            contentType: format,
            editable: isEditable,
            editorProps: {
                attributes: {
                    'aria-multiline': 'true',
                    role: 'textbox',
                },
            },
            extensions: [
                ...schemaExtensions,
                Placeholder.configure({
                    placeholder: () => propsRef.current.placeholder ?? '',
                }),
                CharacterCount.configure({ limit: initialLimit }),
                Markdown,
                Extension.create({
                    addProseMirrorPlugins() {
                        return [
                            new Plugin({
                                props: {
                                    handleKeyDown: (view, event) => {
                                        if (
                                            !view.editable ||
                                            !(event.metaKey || event.ctrlKey) ||
                                            event.shiftKey ||
                                            event.altKey ||
                                            event.key.toLowerCase() !== 'k'
                                        ) {
                                            return false;
                                        }
                                        let hasLink = false;
                                        for (const open of [
                                            ...linkOpeners,
                                        ].toReversed()) {
                                            const result = open();
                                            if (result === 'absent') continue;
                                            hasLink = true;
                                            if (result === 'opened') break;
                                        }
                                        if (hasLink) event.stopPropagation();
                                        return hasLink;
                                    },
                                },
                            }),
                        ];
                    },
                    name: 'editorLinkShortcut',
                }),
                ...extensions,
            ],
            immediatelyRender: false,
            onUpdate: ({ editor }) => {
                const { isControlled, onValueChange, readValue } =
                    propsRef.current;
                if (!onValueChange && !isControlled) return;
                const value = readValue(editor);
                valueRef.current = value;
                onValueChange?.(value);
                if (isControlled) setRevision((prev) => prev + 1);
            },
        },
        [],
    );

    React.useEffect(() => {
        if (
            !editor ||
            !isControlled ||
            valueProp === undefined ||
            isSameValue(valueRef.current, valueProp)
        )
            return;
        valueRef.current = valueProp;
        const { from, to } = editor.state.selection;
        editor
            .chain()
            .setContent(valueProp, { contentType: format, emitUpdate: false })
            .setTextSelection({ from, to })
            .run();
    }, [editor, isControlled, valueProp, format, revision]);

    const [createdEditor, setCreatedEditor] =
        React.useState<null | TiptapEditor>(null);
    React.useEffect(() => {
        if (!editor) return;
        const onCreate = () => setCreatedEditor(editor);
        editor.on('create', onCreate);
        return () => {
            editor.off('create', onCreate);
        };
    }, [editor]);
    const isCreated =
        !!editor && (createdEditor === editor || editor.isInitialized);

    React.useEffect(() => {
        if (!editor || editor.isDestroyed) return;
        editor.view.dispatch(editor.state.tr);
    }, [editor, placeholder]);

    React.useEffect(() => {
        if (!editor || editor.isEditable === isEditable) return;
        editor.setEditable(isEditable, false);
    }, [editor, isEditable]);

    const labels = React.useMemo<EditorLabels>(
        () => ({ ...DEFAULT_LABELS, ...labelsProp }),
        [labelsProp],
    );

    const contextValue = React.useMemo<EditorContextValue>(
        () => ({
            editable: isEditable,
            editor: isCreated ? editor : null,
            instance: editor,
            labels,
            limit: initialLimit,
            linkOpeners,
        }),
        [editor, isCreated, labels, isEditable, initialLimit, linkOpeners],
    );

    const RootPrimitive = asChild ? Slot : 'div';

    return (
        <EditorContext.Provider value={contextValue}>
            <RootPrimitive
                data-disabled={disabled ? '' : undefined}
                data-pending={isCreated ? undefined : ''}
                data-readonly={readOnly ? '' : undefined}
                data-slot="editor"
                {...props}
                className={cn(
                    'flex flex-col overflow-hidden rounded-md border border-line-hover bg-background shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20 data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:border-line-hover dark:bg-input/30 dark:has-aria-invalid:ring-destructive/40',
                    className,
                )}
            />
        </EditorContext.Provider>
    );
}

function EditorContent({
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className,
    ...props
}: React.ComponentProps<'div'>) {
    const {
        editable,
        editor: readyEditor,
        instance: editor,
        labels,
    } = useEditorContext(CONTENT_NAME);

    useIsoLayoutEffect(() => {
        if (!editor) return;
        const dom = editor.view.dom;
        const attributes: Record<string, string | undefined> = {
            'aria-describedby': ariaDescribedBy,
            'aria-invalid':
                ariaInvalid === undefined || ariaInvalid === false
                    ? undefined
                    : String(ariaInvalid),
            'aria-label': ariaLabelledBy
                ? ariaLabel
                : (ariaLabel ?? labels.content),
            'aria-labelledby': ariaLabelledBy,
            'aria-readonly': editable ? undefined : 'true',
        };
        for (const [name, value] of Object.entries(attributes))
            setOrRemoveAttribute(dom, name, value);
    }, [
        editor,
        editable,
        labels.content,
        ariaLabel,
        ariaLabelledBy,
        ariaDescribedBy,
        ariaInvalid,
    ]);

    return (
        <EditorContentPrimitive
            data-pending={readyEditor ? undefined : ''}
            data-slot="editor-content"
            editor={editor}
            {...props}
            className={cn(
                'min-h-0 flex-1 overflow-y-auto text-base *:min-h-24 *:px-3 *:py-2 *:outline-none md:text-sm [&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-muted-foreground [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)] [&_.tiptap>*:first-child]:mt-0 [&_.tiptap>*:last-child]:mb-0 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_blockquote]:italic [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_h1]:mt-6 [&_h1]:mb-2 [&_h1]:text-2xl [&_h1]:font-medium [&_h1]:tracking-tight [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:tracking-tight [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-medium [&_hr]:my-4 [&_hr]:border-border [&_hr.ProseMirror-selectednode]:border-ring [&_input[type=checkbox]]:size-4 [&_input[type=checkbox]]:accent-primary [&_li]:my-1 [&_li>div>p]:my-0 [&_li>p]:my-0 [&_li[data-checked=true]>div]:text-muted-foreground [&_li[data-checked=true]>div]:line-through [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_p]:leading-6 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[1em] [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-1 [&_ul[data-type=taskList]>li]:flex [&_ul[data-type=taskList]>li]:items-start [&_ul[data-type=taskList]>li]:gap-2 [&_ul[data-type=taskList]>li>div]:flex-1 [&_ul[data-type=taskList]>li>label]:mt-1',
                className,
            )}
        />
    );
}

function useEditorContext(consumerName: string) {
    const context = React.useContext(EditorContext);
    if (!context) {
        throw new Error(
            `\`${consumerName}\` must be used within \`${ROOT_NAME}\``,
        );
    }
    return context;
}

function useEditorInstance() {
    return useEditorContext('useEditorInstance').editor;
}

const TOOLBAR_ITEM_SELECTOR = "button, [role='combobox'], a[href]";

interface EditorBlockProps extends React.ComponentProps<typeof Button> {
    block: EditorBlockType;
}

interface EditorBlockSelectProps extends React.ComponentProps<
    typeof SelectTrigger
> {
    blocks?: EditorBlockType[];
}

interface EditorBubbleMenuProps extends DivProps, FloatingOptions {}

interface EditorButtonProps extends React.ComponentProps<typeof Button> {
    pressed?: boolean;
}

interface EditorLinkProps extends React.ComponentProps<typeof Button> {
    onOpenChange?: (isOpen: boolean) => void;
    open?: boolean;
}

interface EditorMarkProps extends React.ComponentProps<typeof Button> {
    mark: EditorMarkType;
}

interface EditorSlashMenuItemData {
    description?: string;
    icon?: React.ReactNode;
    keywords?: string[];
    label: string;
    onSelect: (props: { editor: TiptapEditor; range: Range }) => void;
    value: string;
}

interface EditorToolbarProps extends DivProps {
    orientation?: 'horizontal' | 'vertical';
}

interface FloatingOptions {
    align?: Align;
    alignOffset?: number;
    avoidCollisions?: boolean;
    collisionPadding?: number;
    portalContainer?: DocumentFragment | Element | null;
    side?: Side;
    sideOffset?: number;
}

interface SlashMenuContextValue {
    getOptionId: (value: string) => string;
    highlightedValue?: string;
    listboxId: string;
    onHighlight: (value: string) => void;
    onSelect: (item: EditorSlashMenuItemData) => void;
}

function EditorBlock({
    block,
    children,
    disabled = false,
    onClick,
    ...props
}: EditorBlockProps) {
    const { editable, editor, labels } = useEditorContext(BLOCK_NAME);
    const state = useEditorState({
        editor,
        selector: () =>
            editor
                ? {
                      active: getCurrentBlock(editor) === block,
                      can: BLOCK_COMMANDS[block]
                          .toggle(editor.can().chain())
                          .run(),
                  }
                : null,
    });

    return (
        <EditorButton
            aria-label={labels[block]}
            data-block={block}
            disabled={disabled || !editable || !state?.can}
            pressed={state?.active ?? false}
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (!editor || event.defaultPrevented) return;
                BLOCK_COMMANDS[block].toggle(editor.chain().focus()).run();
            }}
        >
            {children ?? <EditorIcon name={block} />}
        </EditorButton>
    );
}

function EditorBlockSelect({
    blocks = [...BLOCKS],
    className,
    disabled = false,
    ...props
}: EditorBlockSelectProps) {
    const { editable, editor, labels } = useEditorContext(BLOCK_SELECT_NAME);
    const current = useEditorState({
        editor,
        selector: () => (editor ? getCurrentBlock(editor) : undefined),
    });
    const focusEditorOnCloseRef = React.useRef(false);

    return (
        <Select
            disabled={disabled || !editable || !editor}
            onValueChange={(value) => {
                if (!editor) return;
                focusEditorOnCloseRef.current = true;
                const block = blocks.find((candidate) => candidate === value);
                if (!block) return;
                BLOCK_COMMANDS[block].set(editor.chain()).run();
            }}
            value={current && blocks.includes(current) ? current : ''}
        >
            <SelectTrigger
                aria-label={labels.blockType}
                data-slot="editor-block-select"
                {...props}
                className={cn(
                    'h-8 w-36 border-transparent bg-transparent shadow-none hover:bg-accent dark:bg-transparent dark:hover:bg-accent/50',
                    className,
                )}
            >
                <SelectValue placeholder={labels.blockType} />
            </SelectTrigger>
            <SelectContent
                align="start"
                onCloseAutoFocus={(event) => {
                    if (!focusEditorOnCloseRef.current) return;
                    focusEditorOnCloseRef.current = false;
                    event.preventDefault();
                    editor?.view.focus();
                }}
                onEscapeKeyDown={() => {
                    focusEditorOnCloseRef.current = true;
                }}
                position="popper"
            >
                {blocks.map((block) => (
                    <SelectItem key={block} value={block}>
                        {labels[block]}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function EditorBubbleMenu({
    align,
    alignOffset,
    asChild,
    avoidCollisions,
    className,
    collisionPadding,
    onBlur: onBlurProp,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    onMouseDown: onMouseDownProp,
    portalContainer,
    ref,
    side,
    sideOffset,
    ...props
}: EditorBubbleMenuProps) {
    const { editable, editor, labels } = useEditorContext(BUBBLE_MENU_NAME);
    const [hasFocus, setHasFocus] = React.useState(false);
    const state = useEditorState({
        editor,
        selector: () => {
            if (!editor) return null;
            const { doc, selection } = editor.state;
            const { empty, from, to } = selection;
            return {
                focused: editor.isFocused,
                from,
                to,
                visible:
                    !empty &&
                    !(selection instanceof NodeSelection) &&
                    !editor.isActive('codeBlock') &&
                    doc.textBetween(from, to, ' ').trim().length > 0,
            };
        },
    });

    const isOpen = editable && !!state?.visible && (state.focused || hasFocus);
    const contentElement = editor?.view.dom.parentElement ?? null;
    const getSelectionRect = React.useCallback(() => {
        if (!editor) return null;
        const { from, head, to } = editor.state.selection;
        const rect = posToDOMRect(editor.view, from, to);
        const headRect = posToDOMRect(editor.view, head, head);
        return rect.height > headRect.height * 1.5 ? headRect : rect;
    }, [editor]);
    const blurTimeoutRef = React.useRef<null | number>(null);

    if (hasFocus && !state?.visible) setHasFocus(false);

    React.useEffect(
        () => () => {
            if (blurTimeoutRef.current)
                window.clearTimeout(blurTimeoutRef.current);
        },
        [],
    );

    const {
        setFloating,
        side: placedSide,
        style,
        update,
    } = useEditorFloating(isOpen, editor, getSelectionRect, contentElement, {
        align,
        alignOffset,
        avoidCollisions,
        collisionPadding,
        side,
        sideOffset,
    });

    React.useEffect(() => {
        if (isOpen) update();
    }, [isOpen, update, state?.from, state?.to]);

    const menuRef = React.useRef<HTMLDivElement>(null);
    const composedRef = useMergedRefs(ref, menuRef);
    const { onFocus, onKeyDown } = useRovingFocus(
        menuRef,
        'horizontal',
        isOpen,
    );

    if (!isOpen || typeof document === 'undefined') return null;

    const MenuPrimitive = asChild ? Slot : 'div';

    return ReactDOM.createPortal(
        <div
            className="z-50"
            data-slot="editor-bubble-menu-positioner"
            ref={setFloating}
            style={style}
        >
            <MenuPrimitive
                aria-label={labels.toolbar}
                aria-orientation="horizontal"
                data-side={placedSide}
                data-slot="editor-bubble-menu"
                data-state="open"
                role="toolbar"
                {...props}
                className={cn(
                    'flex items-center gap-0.5 rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                    className,
                )}
                onBlur={(event: React.FocusEvent<HTMLDivElement>) => {
                    onBlurProp?.(event);
                    blurTimeoutRef.current = window.setTimeout(
                        () => setHasFocus(false),
                        0,
                    );
                }}
                onFocus={(event: React.FocusEvent<HTMLDivElement>) => {
                    onFocusProp?.(event);
                    if (blurTimeoutRef.current)
                        window.clearTimeout(blurTimeoutRef.current);
                    setHasFocus(true);
                    if (!event.defaultPrevented) onFocus(event);
                }}
                onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
                    onKeyDownProp?.(event);
                    if (event.defaultPrevented) return;
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        editor?.commands.focus();
                        return;
                    }
                    onKeyDown(event);
                }}
                onMouseDown={(event: React.MouseEvent<HTMLDivElement>) => {
                    onMouseDownProp?.(event);
                    if (!(event.target instanceof HTMLInputElement)) {
                        event.preventDefault();
                    }
                }}
                ref={composedRef}
            />
        </div>,
        portalContainer ?? document.body,
    );
}

function EditorButton({
    className,
    onMouseDown,
    pressed,
    size = 'icon-sm',
    variant = 'ghost',
    ...props
}: EditorButtonProps) {
    return (
        <Button
            aria-pressed={pressed}
            size={size}
            type="button"
            variant={variant}
            {...props}
            className={cn(
                'aria-pressed:bg-accent aria-pressed:text-accent-foreground',
                className,
            )}
            onMouseDown={(event) => {
                onMouseDown?.(event);
                if (!event.defaultPrevented) event.preventDefault();
            }}
        />
    );
}

function EditorLink({
    children,
    disabled = false,
    onOpenChange,
    open: openProp,
    ...props
}: EditorLinkProps) {
    const { editable, editor, labels, linkOpeners } =
        useEditorContext(LINK_NAME);
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
    const isOpen = openProp ?? uncontrolledOpen;
    const [url, setUrl] = React.useState('');
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const focusEditorOnCloseRef = React.useRef(false);
    const [invalid, setInvalid] = React.useState(false);
    const inputId = React.useId();

    const state = useEditorState({
        editor,
        selector: () =>
            editor
                ? {
                      active: editor.isActive('link'),
                      can: editor.can().setMark('link'),
                  }
                : null,
    });
    const isDisabled = disabled || !editable || !state?.can;

    const [prevSync, setPrevSync] = React.useState<{
        editor: null | TiptapEditor;
        open: boolean;
    }>({ editor: null, open: false });
    if (isOpen !== prevSync.open || editor !== prevSync.editor) {
        setPrevSync({ editor, open: isOpen });
        if (isOpen) {
            const href: unknown = editor?.getAttributes('link').href;
            setUrl(typeof href === 'string' ? href : '');
            setInvalid(false);
        }
    }

    const onOpenChangeRef = useValueAsRef(onOpenChange);
    const setOpen = React.useCallback(
        (isNextOpen: boolean) => {
            if (isNextOpen) focusEditorOnCloseRef.current = false;
            if (openProp === undefined) setUncontrolledOpen(isNextOpen);
            onOpenChangeRef.current?.(isNextOpen);
        },
        [openProp, onOpenChangeRef],
    );

    const disabledRef = useValueAsRef(isDisabled);
    React.useEffect(() => {
        const opener = (): LinkOpenResult => {
            if (!triggerRef.current?.isConnected) return 'absent';
            if (disabledRef.current) return 'disabled';
            setOpen(true);
            focusEditorOnCloseRef.current = true;
            return 'opened';
        };
        linkOpeners.add(opener);
        return () => {
            linkOpeners.delete(opener);
        };
    }, [disabledRef, linkOpeners, setOpen]);

    const onApply = React.useCallback(
        (href: string) => {
            if (!editor) return;
            const trimmed = href.trim();
            const normalized = normalizeHref(trimmed);
            if (
                trimmed &&
                (/\s/.test(trimmed) ||
                    !editor.can().setLink({ href: normalized }))
            ) {
                setInvalid(true);
                return;
            }
            const chain = editor.chain().focus().extendMarkRange('link');
            if (trimmed) {
                const linked =
                    editor.state.selection.empty && !editor.isActive('link')
                        ? chain.insertContent({
                              marks: [
                                  { attrs: { href: normalized }, type: 'link' },
                              ],
                              text: trimmed,
                              type: 'text',
                          })
                        : chain.setLink({ href: normalized });
                linked
                    .command(({ tr }) => {
                        moveCaretPastLink(tr);
                        return true;
                    })
                    .run();
            } else {
                chain.unsetLink().run();
            }
            focusEditorOnCloseRef.current = true;
            setOpen(false);
        },
        [editor, setOpen],
    );

    return (
        <Popover onOpenChange={setOpen} open={isOpen}>
            <PopoverTrigger asChild>
                <EditorButton
                    aria-label={labels.link}
                    data-slot="editor-link"
                    disabled={isDisabled}
                    pressed={state?.active ?? false}
                    ref={triggerRef}
                    {...props}
                >
                    {children ?? <LinkIcon />}
                </EditorButton>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-80 p-1"
                collisionPadding={8}
                data-slot="editor-link-content"
                onCloseAutoFocus={(event) => {
                    if (!focusEditorOnCloseRef.current) return;
                    focusEditorOnCloseRef.current = false;
                    event.preventDefault();
                    editor?.commands.focus();
                }}
                onEscapeKeyDown={() => {
                    focusEditorOnCloseRef.current = true;
                }}
                onInteractOutside={() => {
                    focusEditorOnCloseRef.current = false;
                }}
            >
                <form
                    className="flex items-center gap-1"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onApply(url);
                    }}
                >
                    <label className="sr-only" htmlFor={inputId}>
                        {labels.linkUrl}
                    </label>
                    <Input
                        aria-invalid={invalid || undefined}
                        autoComplete="off"
                        className="h-8 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
                        id={inputId}
                        inputMode="url"
                        onChange={(event) => {
                            setUrl(event.target.value);
                            setInvalid(false);
                        }}
                        placeholder={labels.linkPlaceholder}
                        value={url}
                    />
                    <Button
                        aria-label={labels.applyLink}
                        size="icon-sm"
                        type="submit"
                        variant="ghost"
                    >
                        <CornerDownLeftIcon />
                    </Button>
                    {state?.active && (
                        <Button
                            aria-label={labels.removeLink}
                            onClick={() => onApply('')}
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                        >
                            <UnlinkIcon />
                        </Button>
                    )}
                </form>
            </PopoverContent>
        </Popover>
    );
}

function EditorMark({
    children,
    disabled = false,
    mark,
    onClick,
    ...props
}: EditorMarkProps) {
    const { editable, editor, labels } = useEditorContext(MARK_NAME);
    const state = useEditorState({
        editor,
        selector: () =>
            editor
                ? {
                      active: editor.isActive(mark),
                      can: editor.can().chain().toggleMark(mark).run(),
                  }
                : null,
    });

    return (
        <EditorButton
            aria-label={labels[mark]}
            data-mark={mark}
            disabled={disabled || !editable || !state?.can}
            pressed={state?.active ?? false}
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;
                editor?.chain().focus().toggleMark(mark).run();
            }}
        >
            {children ?? <EditorIcon name={mark} />}
        </EditorButton>
    );
}

function EditorRedo({
    children,
    disabled = false,
    onClick,
    ...props
}: React.ComponentProps<typeof Button>) {
    const { editable, editor, labels } = useEditorContext(REDO_NAME);
    const can = useEditorState({
        editor,
        selector: () => editor?.can().redo() ?? false,
    });

    return (
        <EditorButton
            aria-label={labels.redo}
            data-slot="editor-redo"
            disabled={disabled || !editable || !can}
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;
                editor?.chain().focus().redo().run();
            }}
        >
            {children ?? <Redo2Icon />}
        </EditorButton>
    );
}

function EditorToolbar({
    asChild,
    className,
    onFocus: onFocusProp,
    onKeyDown: onKeyDownProp,
    orientation = 'horizontal',
    ref,
    ...props
}: EditorToolbarProps) {
    const { editor, labels } = useEditorContext(TOOLBAR_NAME);
    const toolbarRef = React.useRef<HTMLDivElement>(null);
    const composedRef = useMergedRefs(ref, toolbarRef);
    const { onFocus, onKeyDown } = useRovingFocus(toolbarRef, orientation);

    const ToolbarPrimitive = asChild ? Slot : 'div';

    return (
        <ToolbarPrimitive
            aria-label={labels.toolbar}
            aria-orientation={orientation}
            data-orientation={orientation}
            data-slot="editor-toolbar"
            role="toolbar"
            {...props}
            className={cn(
                'flex flex-wrap items-center gap-0.5 p-1 not-last:border-b last:not-first:border-t data-[orientation=vertical]:flex-col',
                className,
            )}
            onFocus={(event: React.FocusEvent<HTMLDivElement>) => {
                onFocusProp?.(event);
                if (!event.defaultPrevented) onFocus(event);
            }}
            onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
                onKeyDownProp?.(event);
                if (event.defaultPrevented) return;
                if (
                    event.key === 'Escape' &&
                    event.currentTarget.contains(event.target as Node)
                ) {
                    event.preventDefault();
                    editor?.commands.focus();
                    return;
                }
                onKeyDown(event);
            }}
            ref={composedRef}
        />
    );
}

function EditorToolbarSeparator({
    className,
    orientation = 'vertical',
    ...props
}: React.ComponentProps<typeof Separator>) {
    return (
        <Separator
            data-slot="editor-toolbar-separator"
            orientation={orientation}
            {...props}
            className={cn(
                'mx-0.5 data-vertical:h-5 data-vertical:self-center',
                className,
            )}
        />
    );
}

function EditorUndo({
    children,
    disabled = false,
    onClick,
    ...props
}: React.ComponentProps<typeof Button>) {
    const { editable, editor, labels } = useEditorContext(UNDO_NAME);
    const can = useEditorState({
        editor,
        selector: () => editor?.can().undo() ?? false,
    });

    return (
        <EditorButton
            aria-label={labels.undo}
            data-slot="editor-undo"
            disabled={disabled || !editable || !can}
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;
                editor?.chain().focus().undo().run();
            }}
        >
            {children ?? <Undo2Icon />}
        </EditorButton>
    );
}

function filterSlashMenuItems(items: EditorSlashMenuItemData[], query: string) {
    const search = query.trim().toLowerCase();
    return search
        ? items.filter((item) =>
              [item.label, item.value, ...(item.keywords ?? [])].some((text) =>
                  text.toLowerCase().includes(search),
              ),
          )
        : items;
}

function getDefaultSlashMenuItems(
    labels: EditorLabels,
): EditorSlashMenuItemData[] {
    return [
        ...BLOCKS.map((block) => ({
            icon: <EditorIcon name={block} />,
            label: labels[block],
            onSelect: ({
                editor,
                range,
            }: {
                editor: TiptapEditor;
                range: Range;
            }) => {
                BLOCK_COMMANDS[block]
                    .set(editor.chain().focus().deleteRange(range))
                    .run();
            },
            value: block,
        })),
        {
            icon: <EditorIcon name="horizontalRule" />,
            keywords: ['hr', 'separator', 'line'],
            label: labels.horizontalRule,
            onSelect: ({ editor, range }) => {
                editor
                    .chain()
                    .focus()
                    .deleteRange(range)
                    .setHorizontalRule()
                    .run();
            },
            value: 'horizontalRule',
        },
    ];
}

function getToolbarItems(toolbar: HTMLElement | null) {
    if (!toolbar) return [];
    return [
        ...toolbar.querySelectorAll<HTMLElement>(TOOLBAR_ITEM_SELECTOR),
    ].filter((item) => !item.matches(":disabled, [aria-disabled='true']"));
}

function useEditorFloating(
    isOpen: boolean,
    editor: null | TiptapEditor,
    getRect: () => DOMRect | null,
    boundary: Element | null,
    {
        align = 'center',
        alignOffset = 0,
        avoidCollisions = true,
        collisionPadding = 8,
        side = 'top',
        sideOffset = 8,
    }: FloatingOptions,
) {
    const reference = React.useMemo(
        () =>
            isOpen && editor
                ? {
                      contextElement: editor.view.dom,
                      getBoundingClientRect: () =>
                          getRect() ?? new DOMRect(-9999, -9999, 0, 0),
                  }
                : null,
        [isOpen, editor, getRect],
    );

    const {
        floatingStyles,
        isPositioned,
        middlewareData,
        placement,
        refs: { setFloating },
        update,
    } = useFloating({
        elements: { reference },
        middleware: [
            offset({ alignmentAxis: alignOffset, mainAxis: sideOffset }),
            avoidCollisions &&
                flip({
                    boundary: boundary ?? undefined,
                    padding: collisionPadding,
                }),
            avoidCollisions &&
                shift({
                    boundary: boundary ?? undefined,
                    padding: collisionPadding,
                }),
            hide({
                boundary: boundary ?? undefined,
                strategy: 'referenceHidden',
            }),
        ],
        open: !!reference,
        placement: align === 'center' ? side : `${side}-${align}`,
        strategy: 'fixed',
        whileElementsMounted: autoUpdate,
    });

    const placedSide =
        SIDES.find((candidate) => placement.startsWith(candidate)) ?? side;
    const hidden = !isPositioned || middlewareData.hide?.referenceHidden;

    return {
        setFloating,
        side: placedSide,
        style: {
            ...floatingStyles,
            visibility: hidden ? 'hidden' : undefined,
        } satisfies React.CSSProperties,
        update,
    };
}

function useRovingFocus(
    ref: React.RefObject<HTMLElement | null>,
    orientation: 'horizontal' | 'vertical',
    isMounted = true,
) {
    const activeRef = React.useRef<HTMLElement | null>(null);

    const sync = React.useCallback(() => {
        const items = getToolbarItems(ref.current);
        const active =
            activeRef.current && items.includes(activeRef.current)
                ? activeRef.current
                : items[0];
        for (const item of items) item.tabIndex = item === active ? 0 : -1;
    }, [ref]);

    useIsoLayoutEffect(() => {
        const toolbar = ref.current;
        if (!toolbar) return;
        sync();
        const observer = new MutationObserver(sync);
        observer.observe(toolbar, {
            attributeFilter: ['disabled', 'aria-disabled'],
            childList: true,
            subtree: true,
        });
        return () => observer.disconnect();
    }, [ref, sync, isMounted]);

    const onFocus = React.useCallback(
        (event: React.FocusEvent<HTMLElement>) => {
            const items = getToolbarItems(ref.current);
            if (!items.includes(event.target)) return;
            activeRef.current = event.target;
            sync();
        },
        [ref, sync],
    );

    const onKeyDown = React.useCallback(
        (event: React.KeyboardEvent<HTMLElement>) => {
            if (!(event.target instanceof HTMLElement)) return;
            const items = getToolbarItems(ref.current);
            const index = items.indexOf(event.target);
            if (index === -1) return;

            const isRtl =
                getComputedStyle(event.currentTarget).direction === 'rtl';
            const prevKey =
                orientation === 'vertical'
                    ? 'ArrowUp'
                    : isRtl
                      ? 'ArrowRight'
                      : 'ArrowLeft';
            const nextKey =
                orientation === 'vertical'
                    ? 'ArrowDown'
                    : isRtl
                      ? 'ArrowLeft'
                      : 'ArrowRight';

            let target: HTMLElement | undefined;
            switch (event.key) {
                case 'End': {
                    target = items.at(-1);
                    break;
                }
                case 'Home': {
                    target = items[0];
                    break;
                }
                case nextKey: {
                    target = items[(index + 1) % items.length];
                    break;
                }
                case prevKey: {
                    target = items[(index - 1 + items.length) % items.length];
                    break;
                }
                default: {
                    return;
                }
            }
            if (!target) return;

            event.preventDefault();
            target.focus();
        },
        [ref, orientation],
    );

    return { onFocus, onKeyDown };
}

const SlashMenuContext = React.createContext<null | SlashMenuContextValue>(
    null,
);

interface EditorCharacterCountProps extends Omit<
    React.ComponentProps<'div'>,
    'children'
> {
    asChild?: boolean;
    children?: (count: {
        characters: number;
        limit?: number;
        words: number;
    }) => React.ReactNode;
    mode?: 'characters' | 'words';
}

interface EditorSlashMenuItemProps extends DivProps {
    item: EditorSlashMenuItemData;
}

interface EditorSlashMenuProps
    extends Omit<DivProps, 'children'>, Omit<FloatingOptions, 'side'> {
    char?: string;
    children?: (item: EditorSlashMenuItemData) => React.ReactNode;
    items?:
        | ((
              defaultItems: EditorSlashMenuItemData[],
          ) => EditorSlashMenuItemData[])
        | EditorSlashMenuItemData[];
    side?: 'bottom' | 'top';
}

interface SlashMenuState {
    clientRect: (() => DOMRect | null) | null;
    highlightedIndex: number;
    open: boolean;
    query: string;
}

function EditorCharacterCount({
    asChild,
    children,
    className,
    mode = 'characters',
    ...props
}: EditorCharacterCountProps) {
    const { editor, limit } = useEditorContext(CHARACTER_COUNT_NAME);
    const count = useEditorState({
        editor,
        selector: () => ({
            characters: editor?.storage.characterCount.characters() ?? 0,
            words: editor?.storage.characterCount.words() ?? 0,
        }),
    }) ?? { characters: 0, words: 0 };
    const isLimit =
        mode === 'characters' &&
        limit !== undefined &&
        count.characters >= limit;

    const CountPrimitive = asChild ? Slot : 'div';

    return (
        <CountPrimitive
            data-limit={isLimit ? '' : undefined}
            data-slot="editor-character-count"
            {...props}
            className={cn(
                'text-xs text-muted-foreground tabular-nums data-limit:text-destructive',
                className,
            )}
        >
            {children
                ? children({ ...count, limit })
                : mode === 'words'
                  ? count.words
                  : limit === undefined
                    ? count.characters
                    : `${count.characters}/${limit}`}
        </CountPrimitive>
    );
}

function EditorSlashMenu({
    align = 'start',
    alignOffset,
    asChild,
    avoidCollisions,
    char = '/',
    children,
    className,
    collisionPadding,
    items: itemsProp,
    onMouseDown,
    portalContainer,
    side = 'bottom',
    sideOffset = 4,
    ...props
}: EditorSlashMenuProps) {
    const { editor, labels } = useEditorContext(SLASH_MENU_NAME);
    const [state, setState] = React.useState<SlashMenuState>({
        clientRect: null,
        highlightedIndex: 0,
        open: false,
        query: '',
    });
    const listboxId = React.useId();

    const allItems = React.useMemo(() => {
        const defaults = getDefaultSlashMenuItems(labels);
        if (!itemsProp) return defaults;
        return typeof itemsProp === 'function'
            ? itemsProp(defaults)
            : itemsProp;
    }, [itemsProp, labels]);
    const items = React.useMemo(
        () => filterSlashMenuItems(allItems, state.query),
        [allItems, state.query],
    );
    const highlightedIndex = Math.min(
        state.highlightedIndex,
        Math.max(items.length - 1, 0),
    );
    const highlightedItem = items[highlightedIndex];

    const commandRef = React.useRef<
        ((item: EditorSlashMenuItemData) => void) | null
    >(null);
    const pluginKey = React.useMemo(
        () =>
            new PluginKey(
                `editorSlashMenu${listboxId.replaceAll(/[^\w]/g, '')}`,
            ),
        [listboxId],
    );

    const onSelect = React.useCallback((item: EditorSlashMenuItemData) => {
        commandRef.current?.(item);
    }, []);

    const keyDownRef = useValueAsRef((event: KeyboardEvent) => {
        if (!editor) return false;
        if (event.key === 'Escape') {
            exitSuggestion(editor.view, pluginKey);
            return true;
        }
        if (items.length === 0) return false;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            const delta = event.key === 'ArrowDown' ? 1 : -1;
            setState((prev) => ({
                ...prev,
                highlightedIndex:
                    (highlightedIndex + delta + items.length) % items.length,
            }));
            return true;
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
            if (highlightedItem) onSelect(highlightedItem);
            return true;
        }
        return false;
    });

    React.useEffect(() => {
        if (!editor || editor.isDestroyed) return;

        const plugin = Suggestion<
            EditorSlashMenuItemData,
            EditorSlashMenuItemData
        >({
            allow: ({ range, state }) =>
                state.doc.resolve(range.from).parent.type.name !== 'codeBlock',
            char,
            command: ({ editor, props: item, range }) => {
                item.onSelect({ editor, range });
            },
            editor,
            pluginKey,
            render: () => ({
                onExit: () => {
                    commandRef.current = null;
                    setState({
                        clientRect: null,
                        highlightedIndex: 0,
                        open: false,
                        query: '',
                    });
                },
                onKeyDown: ({ event }) => keyDownRef.current(event),
                onStart: (props) => {
                    commandRef.current = props.command;
                    setState({
                        clientRect: props.clientRect ?? null,
                        highlightedIndex: 0,
                        open: true,
                        query: props.query,
                    });
                },
                onUpdate: (props) => {
                    commandRef.current = props.command;
                    setState((prev) =>
                        prev.query === props.query
                            ? prev
                            : {
                                  ...prev,
                                  highlightedIndex: 0,
                                  query: props.query,
                              },
                    );
                },
            }),
        });

        editor.registerPlugin(plugin, (plugin, plugins) => [
            plugin,
            ...plugins,
        ]);
        return () => {
            if (!editor.isDestroyed) editor.unregisterPlugin(pluginKey);
        };
    }, [editor, char, pluginKey, keyDownRef]);

    const { clientRect } = state;
    const getTriggerRect = React.useCallback(
        () => clientRect?.() ?? null,
        [clientRect],
    );

    const getOptionId = React.useCallback(
        (value: string) => `${listboxId}-${value}`,
        [listboxId],
    );

    useIsoLayoutEffect(() => {
        if (!editor || !state.open) return;
        const dom = editor.view.dom;
        dom.setAttribute('aria-controls', listboxId);
        dom.setAttribute('aria-autocomplete', 'list');
        setOrRemoveAttribute(
            dom,
            'aria-activedescendant',
            highlightedItem && getOptionId(highlightedItem.value),
        );
        return () => {
            for (const name of [
                'aria-controls',
                'aria-autocomplete',
                'aria-activedescendant',
            ]) {
                dom.removeAttribute(name);
            }
        };
    }, [editor, state.open, listboxId, highlightedItem, getOptionId]);

    const {
        setFloating,
        side: placedSide,
        style,
        update,
    } = useEditorFloating(state.open, editor, getTriggerRect, null, {
        align,
        alignOffset,
        avoidCollisions,
        collisionPadding,
        side,
        sideOffset,
    });

    React.useEffect(() => {
        if (state.open) update();
    }, [state.open, state.query, update]);

    const contextValue = React.useMemo<SlashMenuContextValue>(
        () => ({
            getOptionId,
            highlightedValue: highlightedItem?.value,
            listboxId,
            onHighlight: (value) =>
                setState((prev) => ({
                    ...prev,
                    highlightedIndex: Math.max(
                        items.findIndex((item) => item.value === value),
                        0,
                    ),
                })),
            onSelect,
        }),
        [listboxId, highlightedItem, getOptionId, items, onSelect],
    );

    if (typeof document === 'undefined' || !state.open) return null;

    const MenuPrimitive = asChild ? Slot : 'div';

    return ReactDOM.createPortal(
        <div
            className="z-50"
            data-slot="editor-slash-menu-positioner"
            ref={setFloating}
            style={style}
        >
            <SlashMenuContext.Provider value={contextValue}>
                <MenuPrimitive
                    aria-label={labels.commands}
                    data-side={placedSide}
                    data-slot="editor-slash-menu"
                    data-state="open"
                    id={listboxId}
                    role="listbox"
                    {...props}
                    className={cn(
                        'flex max-h-80 w-64 flex-col overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                        className,
                    )}
                    onMouseDown={(event: React.MouseEvent<HTMLDivElement>) => {
                        onMouseDown?.(event);
                        event.preventDefault();
                    }}
                >
                    {items.length > 0 ? (
                        items.map((item) => (
                            <React.Fragment key={item.value}>
                                {children ? (
                                    children(item)
                                ) : (
                                    <EditorSlashMenuItem item={item} />
                                )}
                            </React.Fragment>
                        ))
                    ) : (
                        <div
                            className="px-2 py-1.5 text-xs text-muted-foreground"
                            data-slot="editor-slash-menu-empty"
                        >
                            {labels.noResults}
                        </div>
                    )}
                </MenuPrimitive>
            </SlashMenuContext.Provider>
        </div>,
        portalContainer ?? document.body,
    );
}

function EditorSlashMenuItem({
    asChild,
    children,
    className,
    item,
    onClick,
    onPointerMove,
    ...props
}: EditorSlashMenuItemProps) {
    const context = React.useContext(SlashMenuContext);
    if (!context) {
        throw new Error(
            `\`${SLASH_MENU_ITEM_NAME}\` must be used within \`${SLASH_MENU_NAME}\``,
        );
    }
    const { getOptionId, highlightedValue, onHighlight, onSelect } = context;
    const isHighlighted = highlightedValue === item.value;
    const itemRef = React.useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        if (isHighlighted)
            itemRef.current?.scrollIntoView({ block: 'nearest' });
    }, [isHighlighted]);

    const ItemPrimitive = asChild ? Slot : 'div';

    return (
        <ItemPrimitive
            aria-selected={isHighlighted}
            data-highlighted={isHighlighted ? '' : undefined}
            data-slot="editor-slash-menu-item"
            id={getOptionId(item.value)}
            role="option"
            {...props}
            className={cn(
                "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
                className,
            )}
            onClick={(event: React.MouseEvent<HTMLDivElement>) => {
                onClick?.(event);
                if (!event.defaultPrevented) onSelect(item);
            }}
            onPointerMove={(event: React.PointerEvent<HTMLDivElement>) => {
                onPointerMove?.(event);
                if (!isHighlighted && !event.defaultPrevented)
                    onHighlight(item.value);
            }}
            ref={itemRef}
        >
            {children ?? (
                <>
                    {item.icon && (
                        <span
                            className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-background"
                            data-slot="editor-slash-menu-item-icon"
                        >
                            {item.icon}
                        </span>
                    )}
                    <span className="flex min-w-0 flex-col">
                        <span className="truncate">{item.label}</span>
                        {item.description && (
                            <span
                                className="truncate text-xs text-muted-foreground"
                                data-slot="editor-slash-menu-item-description"
                            >
                                {item.description}
                            </span>
                        )}
                    </span>
                </>
            )}
        </ItemPrimitive>
    );
}

export {
    Editor,
    EditorBlock,
    EditorBlockSelect,
    EditorBubbleMenu,
    EditorCharacterCount,
    EditorContent,
    EditorLink,
    EditorMark,
    EditorRedo,
    EditorSlashMenu,
    EditorSlashMenuItem,
    type EditorSlashMenuItemData,
    EditorToolbar,
    EditorToolbarSeparator,
    EditorUndo,
    getDefaultSlashMenuItems,
    useEditorInstance,
};
