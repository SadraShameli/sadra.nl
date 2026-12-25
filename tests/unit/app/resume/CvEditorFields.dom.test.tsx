import { type TiptapEditorHTMLElement } from '@tiptap/core';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CvEditorFields } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/CvEditorFields';
import { EMPTY_CV_ENTRY } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/cvPaths';
import { Locale } from '~/lib/i18n/Locale';
import { defaultCvSections } from '~/lib/resume';
import { schemaResolver } from '~/lib/schemaResolver';
import {
    type CvInput,
    cvInputSchema,
    CvSectionKind,
} from '~/lib/schemas/resume';
import {
    plainRichTextDocument,
    RichTextMarkType,
    RichTextNodeType,
} from '~/lib/schemas/richText';

import { pickOption } from '../prop-calculator/accounts/pickOption';
import { labelledSelect } from '../prop-calculator/labelledControl';

vi.mock('sonner', () => ({ toast: vi.fn() }));

function button(name: string): HTMLButtonElement {
    const match = [...document.querySelectorAll('button')].find(
        (element) =>
            (element.getAttribute('aria-label') ??
                element.textContent.trim()) === name,
    );
    if (match === undefined) throw new Error(`missing ${name} button`);
    return match;
}

async function click(element: HTMLElement) {
    await act(async () => element.click());
}

const CUSTOM_SECTIONS: CvInput['document']['sections'] = [
    {
        groups: [],
        id: 'skills',
        kind: CvSectionKind.Skills,
        title: 'Toolkit',
    },
    {
        entries: [{ ...EMPTY_CV_ENTRY, title: 'TradingBot' }],
        id: 'systems',
        kind: CvSectionKind.Entries,
        title: 'Systems',
    },
];

function EditorForm({
    isLanguageFixed = false,
    locale = Locale.Dutch,
    onSave,
    sections = CUSTOM_SECTIONS,
}: {
    isLanguageFixed?: boolean;
    locale?: Locale;
    onSave: (cv: CvInput) => void;
    sections?: CvInput['document']['sections'];
}) {
    const form = useForm<CvInput>({
        defaultValues: {
            document: {
                headline: 'Software Engineer',
                sections,
                summary: plainRichTextDocument(''),
            },
            locale,
            title: 'CV',
        },
        resolver: schemaResolver(cvInputSchema),
    });
    return (
        <form onSubmit={form.handleSubmit(onSave)}>
            <CvEditorFields
                form={form}
                isLanguageFixed={isLanguageFixed}
                languageOptions={[]}
            />
            <button type="submit">Save test CV</button>
        </form>
    );
}

async function openSectionMenu() {
    await act(async () => {
        button('Add section').dispatchEvent(
            new KeyboardEvent('keydown', {
                bubbles: true,
                cancelable: true,
                key: 'ArrowDown',
            }),
        );
    });
    return [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];
}

function sectionTitleInputs() {
    return [
        ...document.querySelectorAll(
            'input[name^="document.sections."][name$=".title"]',
        ),
    ].map((element) => {
        if (!(element instanceof HTMLInputElement))
            throw new TypeError('expected a section title input');
        return element;
    });
}

describe('CvEditorFields', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onSave = vi.fn<(cv: CvInput) => void>();

    beforeEach(async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        onSave.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        await act(async () => root.render(<EditorForm onSave={onSave} />));
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('offers the document language only while the CV has no language yet', async () => {
        expect(container.textContent).toContain('Document language');

        await act(async () =>
            root.render(<EditorForm isLanguageFixed onSave={onSave} />),
        );

        expect(container.textContent).not.toContain('Document language');
    });

    it('writes the summary as formatted text and saves it as a document', async () => {
        const label = [...container.querySelectorAll('label')].find(
            (element) => element.textContent.trim() === 'Summary',
        );
        const editor = container.querySelector<TiptapEditorHTMLElement>(
            `[contenteditable][aria-labelledby="${CSS.escape(label?.id ?? '')}"]`,
        )?.editor;
        if (editor === undefined) throw new Error('missing summary editor');
        expect(container.querySelector('textarea')).toBeNull();

        await act(async () => {
            editor
                .chain()
                .insertContent('Builds trading systems')
                .selectAll()
                .toggleBold()
                .run();
        });
        await click(button('Save test CV'));

        expect(onSave.mock.calls[0]?.[0].document.summary).toEqual({
            content: [
                {
                    content: [
                        {
                            marks: [{ type: RichTextMarkType.Bold }],
                            text: 'Builds trading systems',
                            type: RichTextNodeType.Text,
                        },
                    ],
                    type: RichTextNodeType.Paragraph,
                },
            ],
            type: RichTextNodeType.Doc,
        });
    });

    it('edits a title and keeps nested entry data after removing an earlier section', async () => {
        await click(button('Remove Toolkit'));
        const [title] = sectionTitleInputs();
        if (title === undefined) throw new Error('missing section title input');

        await act(async () => {
            Reflect.set(
                HTMLInputElement.prototype,
                'value',
                'Selected work',
                title,
            );
            title.dispatchEvent(new Event('input', { bubbles: true }));
        });

        expect(button('Drag Selected work to reorder')).toBeDefined();
        expect(container.textContent).toContain('TradingBot');

        await click(button('Save test CV'));
        expect(onSave.mock.calls[0]?.[0].document.sections).toEqual([
            {
                entries: [{ ...EMPTY_CV_ENTRY, title: 'TradingBot' }],
                id: 'systems',
                kind: CvSectionKind.Entries,
                title: 'Selected work',
            },
        ]);
    });

    it('puts a removed section back with everything in it', async () => {
        await click(button('Remove Systems'));
        expect(container.textContent).not.toContain('TradingBot');
        const [message, options] = vi.mocked(toast).mock.lastCall ?? [];
        expect(message).toBe('Systems removed.');
        const action = options?.action;
        if (
            typeof action !== 'object' ||
            action === null ||
            !('onClick' in action)
        )
            throw new TypeError('expected an undo action');
        await act(async () => action.onClick({} as never));

        await click(button('Save test CV'));
        expect(onSave.mock.calls[0]?.[0].document.sections).toEqual(
            CUSTOM_SECTIONS,
        );
    });

    it('offers entries and missing singleton kinds and gives a new languages section a Dutch title', async () => {
        const items = await openSectionMenu();
        expect(items.map((item) => item.textContent.trim())).toEqual([
            'Section with entries',
            'Languages',
        ]);
        const languages = items.find(
            (item) => item.textContent.trim() === 'Languages',
        );
        if (languages === undefined)
            throw new Error('missing Languages option');

        await click(languages);
        expect(sectionTitleInputs().map(({ value }) => value)).toEqual([
            'Toolkit',
            'Systems',
            'Talen',
        ]);
        await click(button('Add section'));
        expect(document.querySelector('[role="menuitem"]')).toBeNull();
        expect(sectionTitleInputs()).toHaveLength(4);
    });

    it('retitles the default sections when a new CV changes language, keeping titles the user wrote', async () => {
        const [systems] = CUSTOM_SECTIONS.toReversed();
        if (systems === undefined) throw new Error('missing custom section');
        await act(async () =>
            root.render(
                <EditorForm
                    key="new-cv"
                    locale={Locale.English}
                    onSave={onSave}
                    sections={[...defaultCvSections(Locale.English), systems]}
                />,
            ),
        );

        await pickOption(
            labelledSelect(container, 'Document language'),
            'Dutch',
        );

        expect(sectionTitleInputs().map(({ value }) => value)).toEqual([
            'Werkervaring',
            'Projecten',
            'Technische vaardigheden',
            'Talen',
            'Opleiding',
            'Systems',
        ]);
    });
});
