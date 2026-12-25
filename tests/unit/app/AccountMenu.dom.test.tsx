import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountMenu } from '~/app/[locale]/(app)/_components/AccountMenu';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { siteContent } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';

import { withMessages } from '../../stubs/withMessages';
import { stubLocationAssign } from './stubLocationAssign';

const auth = vi.hoisted(() => ({
    signOut: vi.fn(() => Promise.resolve({ data: { success: true } })),
}));

vi.mock('~/lib/auth/client', () => ({
    authClient: { signOut: auth.signOut },
}));
vi.mock('next/navigation', () => ({
    usePathname: () => routes.contact,
    useRouter: () => ({ push: vi.fn() }),
}));

async function choose(item: HTMLElement | undefined) {
    if (item === undefined) throw new Error('no such menu item');
    await act(async () => {
        item.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

function isOpen(): boolean {
    return document.querySelector('[role="menu"]') !== null;
}

function menuButton(): HTMLElement {
    const button = document.querySelector<HTMLElement>(
        '.app-shell__account-menu',
    );
    if (button === null) throw new Error('no menu button');
    return button;
}

function menuItems(): HTMLElement[] {
    return [
        ...document.querySelectorAll<HTMLElement>(
            '[role="menuitem"]:not([aria-haspopup])',
        ),
    ];
}

async function movePointer(
    target: HTMLElement,
    type: 'pointerout' | 'pointerover',
    pointerType: 'mouse' | 'touch',
) {
    await act(async () => {
        target.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                pointerType,
                relatedTarget: document.body,
            }),
        );
        await new Promise((resolve) => setTimeout(resolve, 260));
    });
}

function nameOf(item: HTMLElement): null | string {
    return item.getAttribute('aria-label') ?? item.textContent;
}

async function pickFrom(label: string, option: string) {
    await pressEnter(row(label));
    await choose(
        [
            ...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
        ].find(({ textContent }) => textContent === option),
    );
}

async function pressEnter(target: HTMLElement) {
    await act(async () => {
        target.focus();
        target.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

async function pressEscape() {
    await act(async () => {
        document.activeElement?.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }),
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

function row(label: string): HTMLElement {
    const found = [
        ...document.querySelectorAll<HTMLElement>(
            '[role="menuitem"][aria-haspopup]',
        ),
    ].find(({ textContent }) => textContent.startsWith(label));
    if (found === undefined) throw new Error(`no row ${label}`);
    return found;
}

describe('AccountMenu', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function open(isSignedIn: boolean, locale = Locale.English) {
        act(() => {
            root.render(
                withMessages(
                    locale,
                    <QueryClientProvider client={new QueryClient()}>
                        <ThemeProvider attribute="class" defaultTheme="dark">
                            <NavigationBlockerProvider>
                                <AccountMenu signedIn={isSignedIn} />
                            </NavigationBlockerProvider>
                        </ThemeProvider>
                    </QueryClientProvider>,
                ),
            );
        });
        const trigger = container.querySelector('button');
        if (trigger === null) throw new Error('no menu button');
        await pressEnter(trigger);
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('matchMedia', () => ({
            addEventListener: vi.fn(),
            addListener: vi.fn(),
            matches: false,
            removeEventListener: vi.fn(),
            removeListener: vi.fn(),
        }));
        window.history.replaceState(null, '', routes.contact);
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
        document.documentElement.className = '';
        localStorage.clear();
        vi.clearAllMocks();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('opens under the mouse and closes when the mouse leaves', async () => {
        await open(false);
        const trigger = menuButton();
        await pressEscape();
        expect(menuItems()).toHaveLength(0);

        await movePointer(trigger, 'pointerover', 'mouse');
        expect(menuItems().length).toBeGreaterThan(0);

        await movePointer(trigger, 'pointerout', 'mouse');
        expect(menuItems()).toHaveLength(0);
    });

    it('waits for a tap on a touch screen', async () => {
        await open(false);
        const trigger = menuButton();
        await pressEscape();

        await movePointer(trigger, 'pointerover', 'touch');
        expect(menuItems()).toHaveLength(0);
    });

    it('offers a visitor the login and the social profiles, and no log out', async () => {
        await open(false);

        expect(
            menuItems().map((item) => [
                nameOf(item),
                item.getAttribute('href'),
            ]),
        ).toEqual([
            ['Log in', routes.auth.login],
            ...siteContent.socialLinks.map(({ title, url }) => [title, url]),
        ]);
    });

    it('shows every social profile as an icon with a name', async () => {
        await open(false);

        expect(
            menuItems()
                .filter((item) => item.hasAttribute('aria-label'))
                .map((item) => [
                    item.getAttribute('aria-label'),
                    item.textContent,
                    item.querySelectorAll('svg').length,
                ]),
        ).toEqual(['Instagram', 'YouTube'].map((title) => [title, '', 1]));
    });

    it('links a signed-in user to the profile and logs out', async () => {
        const assign = stubLocationAssign();
        await open(true);
        const items = menuItems();

        expect(items.map(nameOf)).toEqual([
            'Profile',
            'Log out',
            ...siteContent.socialLinks.map(({ title }) => title),
        ]);
        expect(items[0]?.getAttribute('href')).toBe(routes.profile.index);

        await choose(items[1]);
        expect(auth.signOut).toHaveBeenCalledOnce();
        await vi.waitFor(() =>
            expect(assign).toHaveBeenCalledExactlyOnceWith(routes.home),
        );
    });

    it('opens the same page in the other language', async () => {
        const assign = stubLocationAssign();
        await open(false);

        expect(row('Language').textContent).toBe('LanguageEN');
        await pickFrom('Language', 'Nederlands');
        expect(assign).toHaveBeenCalledExactlyOnceWith(`/nl${routes.contact}`);
        expect(isOpen()).toBe(false);
    });

    it('switches the theme and stays open', async () => {
        await open(false);

        expect(row('Theme').textContent).toBe('ThemeDark');
        await pickFrom('Theme', 'Light');
        expect(document.documentElement.classList.contains('light')).toBe(true);
        expect(row('Theme').textContent).toBe('ThemeLight');
        expect(isOpen()).toBe(true);
    });

    it('keeps the current choice when it is picked again', async () => {
        const assign = stubLocationAssign();
        await open(false);

        await pickFrom('Theme', 'Dark');
        expect(row('Theme').textContent).toBe('ThemeDark');
        await pickFrom('Language', 'English');
        expect(assign).not.toHaveBeenCalled();
    });

    it('unfolds the languages below their row on a phone', async () => {
        vi.stubGlobal('matchMedia', () => ({
            addEventListener: vi.fn(),
            addListener: vi.fn(),
            matches: true,
            removeEventListener: vi.fn(),
            removeListener: vi.fn(),
        }));
        await open(false);
        const language = menuItems().find(({ textContent }) =>
            textContent.startsWith('Language'),
        );
        await choose(language);

        expect(language?.getAttribute('aria-expanded')).toBe('true');
        expect(document.querySelectorAll('[role="menu"]')).toHaveLength(1);
        expect(
            [...document.querySelectorAll('[role="menuitemradio"]')].map(
                ({ textContent }) => textContent,
            ),
        ).toEqual(['English', 'Nederlands']);
    });

    it('speaks Dutch', async () => {
        await open(true, Locale.Dutch);

        expect(document.body.textContent).toContain('Taal');
        expect(document.body.textContent).toContain('Thema');
        expect(menuItems()[1]?.textContent).toBe('Uitloggen');
    });
});
