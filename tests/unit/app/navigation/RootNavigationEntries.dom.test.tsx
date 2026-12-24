import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RootAccountingEntry } from '~/app/[locale]/(app)/_components/navigation/RootNavigationEntries';
import { ACCOUNTING_NAV_ENTRY } from '~/app/[locale]/(app)/_components/navigation/siteNavigation';
import { ROLE } from '~/lib/auth/roles';

import { navigationLabel } from '../navigationLabel';

interface SessionStub {
    current: null | { readonly user: { readonly role: string } };
}

const session = vi.hoisted((): SessionStub => ({ current: null }));

vi.mock('~/lib/auth/session', () => ({
    readSession: async () => session.current,
}));

describe.each([[RootAccountingEntry, ACCOUNTING_NAV_ENTRY]])(
    'the root-only entry %#',
    (RootEntry, entry) => {
        let container: HTMLDivElement;
        let root: Root;

        async function render(): Promise<void> {
            const element = await RootEntry();
            act(() => {
                root.render(element);
            });
        }

        beforeEach(() => {
            vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
            container = document.createElement('div');
            document.body.append(container);
            root = createRoot(container);
        });

        afterEach(() => {
            act(() => {
                root.unmount();
            });
            container.remove();
            session.current = null;
            vi.unstubAllGlobals();
        });

        it('shows the entry to the root user', async () => {
            session.current = { user: { role: ROLE.ROOT } };
            await render();
            const card = container.querySelector<HTMLElement>('[data-entry]');
            expect(card?.dataset.entry).toBe(entry.id);
            expect(card?.textContent).toContain(
                navigationLabel(entry.labelKey),
            );
            expect(card?.textContent).toContain(
                navigationLabel(entry.descriptionKey),
            );
        });

        it.each([
            null,
            { user: { role: ROLE.ADMIN } },
            { user: { role: ROLE.USER } },
        ])('hides it from everyone else (%o)', async (current) => {
            session.current = current;
            await render();
            expect(container.querySelector('[data-entry]')).toBeNull();
        });
    },
);
