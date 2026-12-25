import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CoverLetters } from '~/app/[locale]/(dashboard)/profile/resume/_components/CoverLetters';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../stubs/withMessages';
import {
    labelledSelect,
    selectedText,
} from '../prop-calculator/labelledControl';

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const idle = () => ({ isPending: false, mutate: vi.fn() });
    return trpcDoubleReact({
        procedures: {
            queryClient: () => ({
                resume: { coverLetters: { list: { invalidate: vi.fn() } } },
            }),
            resume: {
                coverLetters: {
                    addLanguage: { mutation: idle },
                    create: { mutation: idle },
                    delete: { mutation: idle },
                    deleteLanguage: { mutation: idle },
                    duplicate: { mutation: idle },
                    list: {
                        query: () => ({ data: [], isPending: false }),
                    },
                    update: { mutation: idle },
                },
            },
        },
    });
});

function button(name: string): HTMLButtonElement {
    const match = [...document.querySelectorAll('button')].find(
        (element) => element.textContent.trim() === name,
    );
    if (match === undefined) throw new Error(`missing ${name} button`);
    return match;
}

describe('CoverLetters', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('starts a new letter in the language of the site', async () => {
        await act(async () =>
            root.render(
                withMessages(Locale.Dutch, <CoverLetters resumeName="sadra" />),
            ),
        );

        expect(container.querySelector('[role="combobox"]')).toBeNull();
        expect(container.textContent).toContain('Nog geen motivatiebrieven');
        await act(async () => button('Brief toevoegen').click());

        expect(
            selectedText(
                labelledSelect(document.body, 'Taal van het document'),
            ),
        ).toBe('Nederlands');
    });
});
