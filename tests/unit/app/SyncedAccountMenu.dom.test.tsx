import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { SyncedAccountMenu } from '~/app/[locale]/(app)/_components/SyncedAccountMenu';

vi.mock('~/app/[locale]/(app)/_components/AccountMenu', () => ({
    AccountMenu: () => null,
}));

const FIGURES_KEY = 'propAccounts.lastFigures.v1';

it.each([
    ['removes the stored figures once nobody is logged in', null, null],
    ['keeps them for somebody who is logged in', 'user', '[]'],
])('%s', (_name, userId, expected) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    localStorage.setItem(FIGURES_KEY, '[]');
    const root = createRoot(document.createElement('div'));
    act(() =>
        root.render(<SyncedAccountMenu refreshAt={null} userId={userId} />),
    );
    expect(localStorage.getItem(FIGURES_KEY)).toBe(expected);
    act(() => root.unmount());
    localStorage.clear();
    vi.unstubAllGlobals();
});
