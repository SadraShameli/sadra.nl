import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useForm } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CvSkillGroupList } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/CvSkillGroupList';
import { type CvInput, CvSectionKind } from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

const GROUP_LABEL = 'Frontend';
const FIRST_SKILL = 'React';
const NEW_SKILL = 'tRPC';

function elementMatching<Kind extends HTMLElement>(
    selector: string,
    kind: new () => Kind,
): Kind {
    const element = document.querySelector(selector);
    if (!(element instanceof kind)) {
        throw new TypeError(`nothing matches ${selector}`);
    }
    return element;
}

function SkillsForm({ onFormSubmit }: { onFormSubmit: () => void }) {
    const form = useForm<CvInput>({
        defaultValues: {
            document: {
                headline: 'Developer',
                sections: [
                    {
                        groups: [{ items: [FIRST_SKILL], label: GROUP_LABEL }],
                        id: 'skills',
                        kind: CvSectionKind.Skills,
                        title: 'Technical Skills',
                    },
                ],
                summary: plainRichTextDocument(''),
            },
            title: 'Full-stack',
        },
    });

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onFormSubmit();
            }}
        >
            <CvSkillGroupList form={form} path="document.sections.0" />
            <button type="submit">Save</button>
        </form>
    );
}

function tagTexts(): string[] {
    return [
        ...document.querySelectorAll<HTMLElement>(
            '[data-slot="tags-input-item"]',
        ),
    ].map((tag) => tag.textContent.trim());
}

describe('CvSkillGroupList inside the CV form', () => {
    let container: HTMLDivElement;
    let root: Root;
    let onFormSubmit: () => void;

    beforeEach(async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        onFormSubmit = vi.fn<() => void>();
        await act(async () => {
            root.render(<SkillsForm onFormSubmit={onFormSubmit} />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('adds a typed skill on Enter without submitting the form', async () => {
        const input = elementMatching(
            '[data-slot="tags-input-input"]',
            HTMLInputElement,
        );
        let isEnterAllowed = true;

        await act(async () => {
            input.focus();
            Reflect.set(HTMLInputElement.prototype, 'value', NEW_SKILL, input);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await act(async () => {
            isEnterAllowed = input.dispatchEvent(
                new KeyboardEvent('keydown', {
                    bubbles: true,
                    cancelable: true,
                    key: 'Enter',
                }),
            );
        });

        expect(isEnterAllowed).toBe(false);
        expect(tagTexts()).toEqual([FIRST_SKILL, NEW_SKILL]);
        expect(onFormSubmit).not.toHaveBeenCalled();
    });

    it('removes a skill with its delete button without submitting', async () => {
        const remove = elementMatching(
            '[data-slot="tags-input-item"] button',
            HTMLButtonElement,
        );

        await act(async () => {
            remove.click();
        });

        expect(tagTexts()).toEqual([]);
        expect(onFormSubmit).not.toHaveBeenCalled();
    });

    it('keeps the drag handle from submitting the form', async () => {
        const handle = elementMatching(
            'button[aria-label="Drag Skill group 1 to reorder"]',
            HTMLButtonElement,
        );

        await act(async () => {
            handle.click();
        });

        expect(handle.type).toBe('button');
        expect(onFormSubmit).not.toHaveBeenCalled();
    });

    it('still submits from the save button', async () => {
        const save = elementMatching(
            'button[type="submit"]',
            HTMLButtonElement,
        );

        await act(async () => {
            save.click();
        });

        expect(onFormSubmit).toHaveBeenCalledOnce();
    });
});
