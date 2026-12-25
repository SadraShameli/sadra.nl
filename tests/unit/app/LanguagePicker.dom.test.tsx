import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LanguagePicker } from '~/app/[locale]/(app)/_components/LanguagePicker';
import {
    NavigationBlockerProvider,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../stubs/withMessages';
import { stubLocationAssign } from './stubLocationAssign';

vi.mock('next/navigation', async (original) => ({
    ...(await original<object>()),
    useRouter: () => ({ back: vi.fn(), push: vi.fn(), replace: vi.fn() }),
}));

const PAGE = '/contact?topic=tools#form';

describe('LanguagePicker', () => {
    let container: HTMLDivElement;
    let root: Root;

    function trigger(): HTMLButtonElement {
        const button = container.querySelector('button');
        if (button === null) throw new Error('no language button');
        return button;
    }

    function open(locale: Locale, isUnsaved = false) {
        act(() => {
            root.render(
                withMessages(
                    locale,
                    <NavigationBlockerProvider>
                        <UnsavedText isUnsaved={isUnsaved} />
                        <LanguagePicker />
                    </NavigationBlockerProvider>,
                ),
            );
        });
        act(() => {
            trigger().dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
    }

    function pick(locale: Locale) {
        const option = document.querySelector<HTMLElement>(
            `[role="menuitemradio"][lang="${CSS.escape(locale)}"]`,
        );
        if (option === null) throw new Error(`no option ${locale}`);
        act(() => {
            option.click();
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        window.history.replaceState(null, '', PAGE);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        window.history.replaceState(null, '', '/');
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it.each([
        [Locale.English, 'Language: English'],
        [Locale.Dutch, 'Taal: Nederlands'],
    ])('shows the current code %s and names it', (locale, label) => {
        open(locale);

        expect(trigger().textContent).toBe(locale);
        expect(trigger().getAttribute('aria-label')).toBe(label);
    });

    it('lists both languages in their own name and marks the current one', () => {
        open(Locale.Dutch);

        expect(
            options().map((option) => [
                option.lang,
                option.textContent,
                option.getAttribute('aria-checked'),
            ]),
        ).toEqual([
            ['en', 'English', 'false'],
            ['nl', 'Nederlands', 'true'],
        ]);
    });

    it('stays on the page when the current language is picked', () => {
        const assign = stubLocationAssign();
        open(Locale.English);
        pick(Locale.English);

        expect(assign).not.toHaveBeenCalled();
    });

    it('opens the same page, query and hash in the other language', () => {
        const assign = stubLocationAssign();
        open(Locale.English);
        pick(Locale.Dutch);

        expect(assign).toHaveBeenCalledExactlyOnceWith(
            '/nl/contact?topic=tools#form',
        );
    });

    it('asks first when the page has unsaved text', () => {
        const assign = stubLocationAssign();
        open(Locale.English, true);
        pick(Locale.Dutch);

        const dialog = document.querySelector('[role="alertdialog"]');
        expect(dialog?.textContent).toContain('Discard your changes?');
        expect(assign).not.toHaveBeenCalled();

        act(() => {
            [...(dialog?.querySelectorAll('button') ?? [])]
                .find(({ textContent }) => textContent === 'Discard')
                ?.click();
        });
        expect(assign).toHaveBeenCalledExactlyOnceWith(
            '/nl/contact?topic=tools#form',
        );
    });
});

function options(): HTMLElement[] {
    return [
        ...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
    ];
}

function UnsavedText({ isUnsaved }: { readonly isUnsaved: boolean }) {
    useBlockNavigationWhile(isUnsaved);
    return null;
}
