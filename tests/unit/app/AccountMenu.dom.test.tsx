import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountMenu } from '~/app/[locale]/(app)/_components/AccountMenu';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { accountMenuProfiles } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';

import { withMessages } from '../../stubs/withMessages';
import { pickOption } from './prop-calculator/accounts/pickOption';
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

function dropdown(label: string): HTMLElement {
    const trigger = [
        ...document.querySelectorAll<HTMLElement>('[role="combobox"]'),
    ].find((candidate) => labelOf(candidate).startsWith(label));
    if (trigger === undefined) throw new Error(`no dropdown ${label}`);
    return trigger;
}

function isOpen(): boolean {
    return document.querySelector('[role="dialog"]') !== null;
}

function labelOf(trigger: HTMLElement): string {
    return (trigger.getAttribute('aria-labelledby') ?? '')
        .split(' ')
        .map((id) => document.querySelector(`#${CSS.escape(id)}`)?.textContent)
        .join(' ');
}

function menuItems(): HTMLElement[] {
    return [
        ...document.querySelectorAll<HTMLElement>(
            '[role="dialog"] :is(a, button:not([role="combobox"]))',
        ),
    ];
}

function nameOf(item: HTMLElement): null | string {
    return item.getAttribute('aria-label') ?? item.textContent;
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
        await act(async () => {
            container.querySelector('button')?.click();
            await Promise.resolve();
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('matchMedia', () => ({
            addListener: vi.fn(),
            matches: true,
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

    it('offers a visitor the login and the social profiles, and no log out', async () => {
        await open(false);

        expect(
            menuItems().map((item) => [
                nameOf(item),
                item.getAttribute('href'),
            ]),
        ).toEqual([
            ['Log in', routes.auth.login],
            ...accountMenuProfiles.map(({ title, url }) => [title, url]),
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
        ).toEqual(
            ['GitHub', 'LinkedIn', 'Instagram', 'YouTube'].map((title) => [
                title,
                '',
                1,
            ]),
        );
    });

    it('links a signed-in user to the profile and logs out', async () => {
        const assign = stubLocationAssign();
        await open(true);
        const items = menuItems();

        expect(items.map(nameOf)).toEqual([
            'Log out',
            'Profile',
            ...accountMenuProfiles.map(({ title }) => title),
        ]);
        expect(items[1]?.getAttribute('href')).toBe(routes.profile.index);

        await choose(items[0]);
        expect(auth.signOut).toHaveBeenCalledOnce();
        await vi.waitFor(() =>
            expect(assign).toHaveBeenCalledExactlyOnceWith(routes.home),
        );
    });

    it('opens the same page in the other language', async () => {
        const assign = stubLocationAssign();
        await open(false);

        expect(labelOf(dropdown('Language'))).toBe('Language English');
        await pickOption(dropdown('Language'), 'Nederlands');
        expect(assign).toHaveBeenCalledExactlyOnceWith(`/nl${routes.contact}`);
        expect(isOpen()).toBe(false);
    });

    it('switches the theme and stays open', async () => {
        await open(false);

        expect(labelOf(dropdown('Theme'))).toBe('Theme Night');
        await pickOption(dropdown('Theme'), 'Day');
        expect(document.documentElement.classList.contains('light')).toBe(true);
        expect(labelOf(dropdown('Theme'))).toBe('Theme Day');
        expect(isOpen()).toBe(true);
    });

    it('keeps the current choice when it is picked again', async () => {
        const assign = stubLocationAssign();
        await open(false);

        await pickOption(dropdown('Theme'), 'Night');
        await pickOption(dropdown('Language'), 'English');
        expect(labelOf(dropdown('Theme'))).toBe('Theme Night');
        expect(labelOf(dropdown('Language'))).toBe('Language English');
        expect(assign).not.toHaveBeenCalled();
    });

    it('speaks Dutch', async () => {
        await open(true, Locale.Dutch);

        expect(document.body.textContent).toContain('Taal');
        expect(document.body.textContent).toContain('Thema');
        expect(menuItems()[0]?.textContent).toBe('Uitloggen');
    });
});
