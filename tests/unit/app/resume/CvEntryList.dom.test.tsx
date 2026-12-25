import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useForm } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CvEntryList } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/CvEntryList';
import { EMPTY_CV_ENTRY } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/cvPaths';
import { Locale } from '~/lib/i18n/Locale';
import { schemaResolver } from '~/lib/schemaResolver';
import {
    type CvInput,
    cvInputSchema,
    CvSectionKind,
} from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

const TITLE = 'NOBEARS';
const ROLE = 'Full-Stack Developer';
const RENAMED = 'Blue Star';

function buttonNamed(name: string): HTMLButtonElement {
    const button = [...document.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === name,
    );
    if (button === undefined) throw new TypeError(`no button ${name}`);
    return button;
}

async function click(button: HTMLButtonElement) {
    await act(async () => {
        button.click();
    });
}

function dialog(): Element | null {
    return document.querySelector('[role="dialog"]');
}

function dialogTitleInput(): HTMLInputElement {
    const input = dialog()?.querySelector('input[name$=".title"]');
    if (!(input instanceof HTMLInputElement)) {
        throw new TypeError('no title input in the dialog');
    }
    return input;
}

function ExperienceForm({ title }: { title: string }) {
    const form = useForm<CvInput>({
        defaultValues: {
            document: {
                headline: ROLE,
                sections: [
                    {
                        entries: [{ ...EMPTY_CV_ENTRY, role: ROLE, title }],
                        id: 'experience',
                        kind: CvSectionKind.Entries,
                        title: 'Experience',
                    },
                ],
                summary: plainRichTextDocument(''),
            },
            locale: Locale.English,
            title: 'Software Engineer',
        },
        resolver: schemaResolver(cvInputSchema),
    });

    return (
        <form
            noValidate
            onSubmit={form.handleSubmit(() => {
                return;
            })}
        >
            <CvEntryList form={form} name="document.sections.0.entries" />
            <button type="submit">Save</button>
        </form>
    );
}

describe('CvEntryList', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function render(title: string) {
        await act(async () => {
            root.render(<ExperienceForm title={title} />);
        });
    }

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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('lists an entry as a row and edits its fields in a dialog', async () => {
        await render(TITLE);

        expect(container.textContent).toContain(TITLE);
        expect(container.textContent).toContain(ROLE);
        expect(container.querySelector('input')).toBeNull();
        expect(dialog()).toBeNull();

        await click(buttonNamed('Edit'));

        expect(dialog()?.textContent).toContain(TITLE);
        expect(dialogTitleInput().value).toBe(TITLE);
    });

    it('shows a title typed in the dialog on the row once done', async () => {
        await render(TITLE);
        await click(buttonNamed('Edit'));

        await act(async () => {
            const input = dialogTitleInput();
            Reflect.set(HTMLInputElement.prototype, 'value', RENAMED, input);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await click(buttonNamed('Done'));

        expect(dialog()).toBeNull();
        expect(container.textContent).toContain(RENAMED);
    });

    it('opens a new entry in the dialog as soon as it is added', async () => {
        await render(TITLE);

        await click(buttonNamed('Add entry'));

        expect(dialog()?.textContent).toContain('Entry 2');
        expect(dialogTitleInput().value).toBe('');
    });

    it('marks a row that fails validation on save', async () => {
        await render('');

        await click(buttonNamed('Save'));

        expect(container.textContent).toContain('Needs fixing');
    });
});
