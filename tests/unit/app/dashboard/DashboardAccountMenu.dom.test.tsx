import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { DashboardAccountMenu } from '~/app/[locale]/(dashboard)/_components/DashboardAccountMenu';
import { SidebarProvider } from '~/components/ui/sidebar';
import { ROLE } from '~/lib/auth/roles';

import { render, unmountAll } from '../auth/authScreen';

vi.mock('~/lib/auth/useSignOut', () => ({
    useSignOut: () => ({
        isPending: false,
        label: 'Log out',
        signOut: vi.fn(),
    }),
}));

beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(async () => {
    await unmountAll();
    vi.unstubAllGlobals();
});

it('names an account without a name by its address', async () => {
    const user = { email: 'nora@example.test', name: ' ', role: ROLE.USER };
    await render(
        <SidebarProvider>
            <DashboardAccountMenu user={user} />
        </SidebarProvider>,
    );
    expect(document.querySelector('button')?.getAttribute('aria-label')).toBe(
        'Account menu for nora@example.test',
    );
});
