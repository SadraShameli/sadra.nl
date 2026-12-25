import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountManagement } from '~/app/[locale]/(dashboard)/profile/_components/AccountManagement';
import { AccountScreen } from '~/app/[locale]/(dashboard)/profile/_components/AccountScreen';
import { ActionPlaceholder } from '~/app/[locale]/(dashboard)/profile/_components/ActionPlaceholder';
import { PendingSensorHub } from '~/app/[locale]/(dashboard)/profile/_components/SensorHubTab';
import { DashboardPage } from '~/components/dashboard';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { PendingPage } from '~/components/PendingPage';
import { ROLE } from '~/lib/auth/roles';
import { TRPCReactProvider } from '~/trpc/react';

vi.mock('~/lib/trading/actions', () => ({}));
vi.mock('next/navigation', () => ({
    usePathname: () => '/profile',
    useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => {
        throw new Error('The address is not known in the prerendered page');
    },
}));

describe('the profile screens before their data', () => {
    let container: HTMLDivElement;
    let root: Root;
    const request = vi.fn();

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('fetch', request);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function show(screen: ReactNode): void {
        act(() => {
            root.render(
                <TRPCReactProvider>
                    <NavigationBlockerProvider>
                        <DashboardPage
                            actions={<ActionPlaceholder label="New item" />}
                            description=""
                            title="Page"
                        >
                            {screen}
                        </DashboardPage>
                    </NavigationBlockerProvider>
                </TRPCReactProvider>,
            );
        });
    }

    it.each([
        {
            name: 'account',
            screen: (
                <PendingPage>
                    <AccountScreen
                        currentName=""
                        email={null}
                        hasPassword
                        userId=""
                    />
                </PendingPage>
            ),
            texts: [
                'Display name',
                'Email',
                'Current password',
                'Active sessions',
                'Delete account',
            ],
        },
        {
            name: 'users',
            screen: (
                <PendingPage>
                    <AccountManagement callerRole={ROLE.USER} />
                </PendingPage>
            ),
            texts: ['Name', 'Email', 'Role', 'Joined', 'All roles'],
        },
    ])('shows the real frame of the $name screen', ({ screen, texts }) => {
        show(screen);
        for (const text of texts) expect(container.textContent).toContain(text);
        expect(
            container.querySelectorAll('[data-slot="skeleton"]').length,
        ).toBeGreaterThan(0);
        expect(container.querySelector('[data-slot="empty"]')).toBeNull();
        expect(
            [...container.querySelectorAll(':scope header button')].map(
                (button) => button.textContent,
            ),
        ).toEqual(['New item']);
        expect(request).not.toHaveBeenCalled();
    });

    it('shows the real frame of the sensor hub in the prerendered page', () => {
        container.innerHTML = renderToString(
            <TRPCReactProvider>
                <PendingSensorHub />
            </TRPCReactProvider>,
        );
        for (const text of ['Locations', 'Devices', 'Subscriptions', 'Added'])
            expect(container.textContent).toContain(text);
        expect(container.querySelector('[data-slot="empty"]')).toBeNull();
        expect(request).not.toHaveBeenCalled();
    });

    it('shows no example name or address where the own one will come', () => {
        show(
            <PendingPage>
                <AccountScreen
                    currentName=""
                    email={null}
                    hasPassword
                    userId=""
                />
            </PendingPage>,
        );
        const inputs = [
            ...container.querySelectorAll<HTMLInputElement>(
                'input[autocomplete="name"], input[autocomplete="email"]',
            ),
        ];
        expect(inputs).toHaveLength(2);
        for (const input of inputs) {
            expect(input.placeholder).toBe('');
            expect(input.value).toBe('');
        }
    });
});
