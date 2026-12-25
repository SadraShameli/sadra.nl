import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardFrame } from '~/app/[locale]/(dashboard)/_components/DashboardFrame';
import { DashboardNavigation } from '~/app/[locale]/(dashboard)/_components/DashboardNavigation';
import { DashboardTopbar } from '~/app/[locale]/(dashboard)/_components/DashboardTopbar';
import { type DashboardUser } from '~/app/[locale]/(dashboard)/_components/DashboardUser';
import { publishCrumb } from '~/app/[locale]/(dashboard)/_components/pageCrumbStore';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { ROLE } from '~/lib/auth/roles';
import { Locale } from '~/lib/i18n/Locale';
import { routes } from '~/lib/site/routes';

import { withPageMessages } from '../../../stubs/withMessages';

const ROOT_USER: DashboardUser = {
    email: 'ada@example.test',
    name: 'Ada Lovelace',
    role: ROLE.ROOT,
};

const LIFTING_SETTINGS = '/profile/lifting/settings';

const navigation = vi.hoisted(() => ({ pathname: '' }));

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));
vi.mock('next/navigation', () => ({
    usePathname: () => navigation.pathname,
    useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('~/lib/auth/client', () => ({ authClient: { signOut: vi.fn() } }));

class SilentObserver {
    disconnect(): void {
        return;
    }

    observe(): void {
        return;
    }

    unobserve(): void {
        return;
    }
}

function labels(selector: string): (null | string)[] {
    return [...document.querySelectorAll(selector)].map((node) =>
        node.getAttribute('aria-label'),
    );
}

function navigationLinks(): (null | string)[] {
    return [
        ...document.querySelectorAll('[data-sidebar="menu-button"][href]'),
    ].map((link) => link.textContent);
}

function pathInTopbar(): null | string | undefined {
    return document.querySelector('header nav')?.textContent;
}

function shell(locale: Locale, user: Promise<DashboardUser | null>): ReactNode {
    return withPageMessages(
        locale,
        ['profile'],
        <QueryClientProvider client={new QueryClient()}>
            <NavigationBlockerProvider>
                <DashboardFrame>
                    <DashboardNavigation user={user} />
                    <DashboardTopbar />
                </DashboardFrame>
            </NavigationBlockerProvider>
        </QueryClientProvider>,
    );
}

describe('the dashboard navigation', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function render(
        locale: Locale,
        {
            isPhone = false,
            user: signedIn = ROOT_USER,
        }: {
            readonly isPhone?: boolean;
            readonly user?: DashboardUser | null;
        } = {},
    ): Promise<void> {
        vi.stubGlobal('matchMedia', () => ({
            addEventListener: vi.fn(),
            matches: isPhone,
            removeEventListener: vi.fn(),
        }));
        const user = Promise.resolve(signedIn);
        await act(async () => {
            root.render(shell(locale, user));
            await user;
        });
    }

    beforeEach(() => {
        vi.stubGlobal('ResizeObserver', SilentObserver);
        Element.prototype.scrollIntoView = vi.fn<() => void>();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        navigation.pathname = LIFTING_SETTINGS;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('lists every page in English', async () => {
        await render(Locale.English);
        expect(navigationLinks()).toEqual([
            'Overview',
            'Trade checklist',
            'Prop accounts',
            'Prop calculator',
            'Lifting tracker',
            'Accounting',
            'Sensor Hub',
            'Users',
            'CVs',
        ]);
        expect(container.querySelector('header')?.textContent).toBe(
            'Lifting trackerSettingsView siteen',
        );
    });

    it('lists every page in Dutch', async () => {
        await render(Locale.Dutch);
        expect(navigationLinks()).toEqual([
            'Overzicht',
            'Trade-checklist',
            'Prop-accounts',
            'Prop-calculator',
            'Krachttraining',
            'Boekhouding',
            'Sensor Hub',
            'Gebruikers',
            'Cv’s',
        ]);
        expect(container.textContent).not.toContain('Werkruimte');
        expect(container.textContent).toContain('Beheer');
        expect(container.querySelector('header')?.textContent).toBe(
            'KrachttrainingInstellingenNaar de sitenl',
        );
    });

    it('offers the language picker beside the other actions of the top bar', async () => {
        await render(Locale.Dutch);
        const picker = container.querySelector(
            ':scope header [aria-label="Taal: Nederlands"]',
        );
        expect(picker).not.toBeNull();
        expect(picker?.className).not.toContain('hidden');
        expect(picker?.nextElementSibling?.getAttribute('aria-label')).toBe(
            'Wisselen tussen licht en donker',
        );
    });

    it('opens the menu of a phone in Dutch', async () => {
        await render(Locale.Dutch, { isPhone: true });
        expect(navigationLinks()).toEqual([]);
        const opener = container.querySelector<HTMLButtonElement>(
            ':scope header [aria-label="Navigatie openen"]',
        );
        act(() => opener?.click());
        const menu = document.querySelector('[role="dialog"]');
        expect(menu?.textContent).toContain('Overzicht');
        expect(menu?.textContent).toContain('Uitloggen');
        expect(labels('[role="dialog"] nav')).toEqual(['Profiel']);
        expect(
            menu?.querySelector(
                `a[href="${CSS.escape(routes.profile.account)}"]`,
            )?.textContent,
        ).toBe('Account');
        expect(
            [...(menu?.querySelectorAll('section') ?? [])].map((group) =>
                group.getAttribute('aria-label'),
            ),
        ).toEqual(['Werkruimte', 'Trading', 'Fitness', 'Beheer']);
    });

    it('opens the search from the menu of a phone', async () => {
        await render(Locale.English, { isPhone: true });
        act(() =>
            container
                .querySelector<HTMLButtonElement>(
                    ':scope header [aria-label="Open navigation"]',
                )
                ?.click(),
        );
        act(() =>
            [
                ...document.querySelectorAll<HTMLButtonElement>(
                    '[role="dialog"] button',
                ),
            ]
                .find((button) => button.textContent === 'Search')
                ?.click(),
        );
        expect(document.querySelector('[cmdk-input]')).not.toBeNull();
    });

    it('ends the path with the item a page names, and holds its place until then', async () => {
        navigation.pathname = routes.propCalculator.accounts.detail('one');
        await render(Locale.English);
        expect(pathInTopbar()).toBe('Prop accountsLoading the name');
        const release = { current: vi.fn<() => void>() as () => void };
        act(() => {
            release.current = publishCrumb({
                name: 'Edit',
                parent: {
                    href: routes.propCalculator.accounts.detail('one'),
                    name: 'Rapid 01',
                },
            });
        });
        expect(pathInTopbar()).toBe('Prop accountsRapid 01Edit');
        act(() => release.current());
        expect(pathInTopbar()).toBe('Prop accountsLoading the name');
    });

    it('names the history as the list a workout belongs to', async () => {
        navigation.pathname = routes.lifting.workout('one');
        await render(Locale.English);
        expect(container.querySelector(':scope header nav')?.textContent).toBe(
            'Lifting trackerHistoryLoading the name',
        );
    });

    it('opens the tool of the page and marks the page inside it', async () => {
        navigation.pathname = routes.accounting.rules;
        await render(Locale.English);
        const current = [
            ...container.querySelectorAll(
                ':scope [data-sidebar] [aria-current="page"]',
            ),
        ];
        expect(current.map((link) => link.textContent)).toEqual([
            'Booking rules',
        ]);
        expect(container.querySelector('header')?.textContent).toBe(
            'AccountingBooking rulesView siteen',
        );
    });

    it('opens and closes the pages of another tool without leaving the page', async () => {
        navigation.pathname = routes.profile.index;
        await render(Locale.English);
        expect(container.querySelector('header')?.textContent).toBe(
            'OverviewView siteen',
        );
        const toggle = container.querySelector<HTMLButtonElement>(
            ':scope [aria-label="Pages of Trade checklist"]',
        );
        const pages = () =>
            [
                ...container.querySelectorAll(
                    ':scope [data-sidebar="menu-sub-button"]',
                ),
            ].map((link) => link.textContent);
        expect(pages()).toEqual([]);
        act(() => toggle?.click());
        expect(pages()).toEqual([
            'Journal',
            'Analytics',
            'Calendar',
            'Pre-market prep',
            'Trading plans',
        ]);
        act(() => toggle?.click());
        expect(pages()).toEqual([]);
    });

    it('offers a visitor the login instead of an account that never loads', async () => {
        navigation.pathname = routes.propCalculator.simulator;
        await render(Locale.English, { user: null });
        const login = container.querySelector(
            `a[href="${CSS.escape(routes.auth.login)}"]`,
        );
        expect(login?.textContent).toBe('Log in');
        expect(container.querySelector('[aria-busy="true"]')).toBeNull();
        expect(navigationLinks()).not.toContain('Accounting');
    });

    it('shows a visitor a lock behind every tool that needs an account, and nobody else', async () => {
        const lockedTools = () =>
            [...container.querySelectorAll('a')]
                .filter((link) => link.textContent.includes('Needs a login'))
                .map((link) => link.getAttribute('href'));
        navigation.pathname = routes.propCalculator.simulator;
        await render(Locale.English, { user: null });
        expect(lockedTools()).toContain(routes.profile.index);
        expect(lockedTools()).toContain(routes.propCalculator.accounts.index);
        expect(lockedTools()).not.toContain(routes.propCalculator.index);
        expect(
            container.querySelector(
                `a[href="${CSS.escape(routes.auth.signup)}"]`,
            )?.textContent,
        ).toBe('Sign up');
    });

    it('locks nothing for somebody who is logged in', async () => {
        await render(Locale.English);
        expect(container.textContent).not.toContain('Needs a login');
    });

    it('offers a visitor Log in on the phone, not Account or Log out', async () => {
        navigation.pathname = routes.propCalculator.simulator;
        await render(Locale.English, { isPhone: true, user: null });
        act(() =>
            container
                .querySelector<HTMLButtonElement>(
                    ':scope header [aria-label="Open navigation"]',
                )
                ?.click(),
        );
        const menu = document.querySelector('[role="dialog"]');
        expect(
            menu?.querySelector(`a[href="${CSS.escape(routes.auth.login)}"]`)
                ?.textContent,
        ).toBe('Log in');
        expect(menu?.textContent).not.toContain('Log out');
        expect(
            menu?.querySelector(
                `a[href="${CSS.escape(routes.profile.account)}"]`,
            ),
        ).toBeNull();
    });
});
