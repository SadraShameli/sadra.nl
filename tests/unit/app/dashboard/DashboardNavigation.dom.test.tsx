import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardFrame } from '~/app/[locale]/(dashboard)/_components/DashboardFrame';
import { DashboardNavigation } from '~/app/[locale]/(dashboard)/_components/DashboardNavigation';
import { DashboardTopbar } from '~/app/[locale]/(dashboard)/_components/DashboardTopbar';
import { type DashboardUser } from '~/app/[locale]/(dashboard)/_components/DashboardUser';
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

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));
vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/lifting-settings',
    useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('~/lib/auth/client', () => ({ authClient: { signOut: vi.fn() } }));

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
        { isPhone = false }: { readonly isPhone?: boolean } = {},
    ): Promise<void> {
        vi.stubGlobal('matchMedia', () => ({
            addEventListener: vi.fn(),
            matches: isPhone,
            removeEventListener: vi.fn(),
        }));
        const user = Promise.resolve(ROOT_USER);
        await act(async () => {
            root.render(shell(locale, user));
            await user;
        });
    }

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

    it('lists every page in English', async () => {
        await render(Locale.English);
        expect(navigationLinks()).toEqual([
            'Overview',
            'Account',
            'Trading plans',
            'Trade checklist',
            'Journal',
            'Prop accounts',
            'Workouts',
            'Programs',
            'Exercises',
            'Lifting settings',
            'Users',
            'Sensor Hub',
            'Accounting',
            'Resumes',
        ]);
        expect(container.querySelector('header')?.textContent).toBe(
            'ProfileLifting settingsView siteen',
        );
    });

    it('lists every page in Dutch', async () => {
        await render(Locale.Dutch);
        expect(navigationLinks()).toEqual([
            'Overzicht',
            'Account',
            'Tradingplannen',
            'Trade-checklist',
            'Journal',
            'Prop-accounts',
            'Trainingen',
            'Programma’s',
            'Oefeningen',
            'Instellingen krachttraining',
            'Gebruikers',
            'Sensor Hub',
            'Boekhouding',
            'Cv’s',
        ]);
        expect(container.textContent).toContain('Werkruimte');
        expect(container.textContent).toContain('Beheer');
        expect(container.querySelector('header')?.textContent).toBe(
            'ProfielInstellingen krachttrainingNaar sitenl',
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
            'Wisselen tussen lichte en donkere modus',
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
    });
});
