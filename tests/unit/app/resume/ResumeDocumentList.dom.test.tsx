import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type ResumeDocumentItem,
    ResumeDocumentList,
    type ResumeDocumentRowActions,
    type ResumeDocumentVersion,
    ResumeLocaleSelect,
    ResumePdfParameter,
} from '~/app/(app)/resume/_components/ResumeDocumentList';
import { type RowAction } from '~/components/RowActionsMenu';
import { ResumeLocale } from '~/lib/schemas/resume';

import {
    clickRowAction,
    openRowActions,
} from '../../components/rowActionsMenu';
import { pickOption } from '../prop-calculator/accounts/pickOption';
import {
    ariaLabelledSelect,
    labelledSelect,
    optionTexts,
    selectedText,
} from '../prop-calculator/labelledControl';

vi.mock('next/link', () => ({
    default: ({ children, ...properties }: ComponentProps<'a'>) => (
        <a data-prefetching-link="" {...properties}>
            {children}
        </a>
    ),
}));

const RESUME_NAME = 'sadra-shameli';
const ENGLISH: ResumeDocumentVersion = {
    id: 'letter-en',
    isReadable: true,
    locale: ResumeLocale.English,
    subtitle: null,
    title: 'Trading roles',
};
const DUTCH: ResumeDocumentVersion = {
    id: 'letter-nl',
    isReadable: true,
    locale: ResumeLocale.Dutch,
    subtitle: null,
    title: 'Backendfuncties',
};

function menuLink(rowTitle: string, label: string): HTMLAnchorElement {
    openRowActions(rowTitle);
    const link = [
        ...document.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]'),
    ].find((candidate) => candidate.textContent.trim() === label);
    if (link === undefined) throw new TypeError(`no ${label} menu link`);
    return link;
}

function submitButton(name: string): HTMLButtonElement {
    const button = [
        ...document.querySelectorAll<HTMLButtonElement>(
            'button[type="submit"]',
        ),
    ].find((candidate) => candidate.textContent.trim() === name);
    if (button === undefined) throw new TypeError(`no ${name} button`);
    return button;
}

function viewHref(rowTitle: string): null | string {
    return menuLink(rowTitle, 'View PDF').getAttribute('href');
}

describe('ResumeDocumentList', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onAddLanguage = vi.fn<(id: string, locale: ResumeLocale) => void>();
    const actionsOf = vi.fn(
        ({ languageAddition }: ResumeDocumentRowActions): RowAction[] =>
            languageAddition === null ? [] : [languageAddition],
    );

    async function render(
        versions: readonly ResumeDocumentVersion[],
        locale = ResumeLocale.English,
    ) {
        const item: ResumeDocumentItem = {
            actionsOf,
            id: 'group',
            isPending: false,
            versions,
        };
        await act(async () => {
            root.render(
                <ResumeDocumentList
                    emptyTitle="No cover letters yet"
                    isAddingLanguage={false}
                    isLoading={false}
                    items={[item]}
                    locale={locale}
                    onAddLanguage={onAddLanguage}
                    parameter={ResumePdfParameter.CoverLetter}
                    resumeName={RESUME_NAME}
                />,
            );
        });
    }

    function lastRowActions(): ResumeDocumentRowActions | undefined {
        return actionsOf.mock.lastCall?.[0];
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        actionsOf.mockClear();
        onAddLanguage.mockClear();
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

    it('shows one row per document in the language the panel picked', async () => {
        await render([ENGLISH, DUTCH], ResumeLocale.Dutch);

        expect(container.querySelectorAll('[role="listitem"]')).toHaveLength(1);
        expect(container.querySelector('button[role="combobox"]')).toBeNull();
        expect(container.textContent).toContain(DUTCH.title);
        expect(container.textContent).not.toContain(ENGLISH.title);
        expect(viewHref(DUTCH.title)).toContain(`letter=${DUTCH.id}`);
        expect(lastRowActions()?.version).toBe(DUTCH);
        expect(lastRowActions()?.languageAddition).toBeNull();
    });

    it('falls back to another language with a note when the picked one is missing', async () => {
        await render([ENGLISH], ResumeLocale.Dutch);

        expect(container.textContent).toContain(ENGLISH.title);
        expect(container.textContent).toContain(
            'No Dutch version yet, showing English',
        );
        expect(viewHref(ENGLISH.title)).toContain(`letter=${ENGLISH.id}`);
    });

    it('keeps View and Download in the row menu as plain links, so a list renders no PDF ahead of a click', async () => {
        await render([ENGLISH]);

        expect(container.querySelector('a')).toBeNull();
        const view = menuLink(ENGLISH.title, 'View PDF');
        expect(view.getAttribute('target')).toBe('_blank');
        expect(Object.hasOwn(view.dataset, 'prefetchingLink')).toBe(false);
        const download = menuLink(ENGLISH.title, 'Download PDF');
        expect(download.hasAttribute('download')).toBe(true);
        expect(download.getAttribute('href')).toContain(
            `download=1&letter=${ENGLISH.id}`,
        );
    });

    it('adds a missing language through one menu entry and a language picker', async () => {
        await render([ENGLISH]);

        openRowActions(ENGLISH.title);
        clickRowAction('Add language');
        const language = labelledSelect(document.body, 'Language');

        expect(
            document.querySelector('[role="dialog"]')?.textContent,
        ).toContain(`Add a language to ${ENGLISH.title}`);
        expect(await optionTexts(language)).toEqual(['Dutch']);
        await act(async () => {
            submitButton('Add language').click();
        });
        expect(onAddLanguage).toHaveBeenCalledWith(
            ENGLISH.id,
            ResumeLocale.Dutch,
        );
    });
});

describe('ResumeLocaleSelect', () => {
    it('offers every language and reports the one picked', async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        const onValueChange = vi.fn<(locale: ResumeLocale) => void>();
        await act(async () => {
            root.render(
                <ResumeLocaleSelect
                    onValueChange={onValueChange}
                    value={ResumeLocale.English}
                />,
            );
        });
        const language = ariaLabelledSelect(container, 'Language');

        expect(selectedText(language)).toBe('English');
        expect(await optionTexts(language)).toEqual(['Dutch', 'English']);
        await pickOption(language, 'Dutch');
        expect(onValueChange).toHaveBeenCalledWith(ResumeLocale.Dutch);

        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });
});
