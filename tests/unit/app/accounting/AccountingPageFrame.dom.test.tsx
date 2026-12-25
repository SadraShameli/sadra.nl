import { act, type ReactNode, use } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountingPageFrame } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingPageFrame';
import { AccountingSection } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { routes } from '~/lib/site/routes';
import { TRPCReactProvider } from '~/trpc/react';

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
    usePathname: () => navigation.pathname,
}));

const NEVER = new Promise<never>(() => undefined);

function Waiting() {
    return use(NEVER);
}

describe('AccountingPageFrame', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(
        section: AccountingSection,
        pathname: string,
        content: ReactNode = <p>content</p>,
    ) {
        navigation.pathname = pathname;
        act(() => {
            root.render(
                <TRPCReactProvider>
                    <AccountingPageFrame
                        className="frame-under-test"
                        pending={<p>pending screen</p>}
                        section={section}
                    >
                        {content}
                    </AccountingPageFrame>
                </TRPCReactProvider>,
            );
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
        vi.unstubAllGlobals();
    });

    it('titles a page and leaves its neighbours to the sidebar', () => {
        render(AccountingSection.Mutations, routes.accounting.mutations);
        expect(container.querySelector('h1')?.textContent).toBe('Entries');
        expect(container.querySelector('nav')).toBeNull();
        expect(container.querySelector('main')).toBeNull();
    });

    it('shows the pending screen of the page under its real title while it loads', () => {
        render(
            AccountingSection.Mutations,
            routes.accounting.mutations,
            <Waiting />,
        );
        expect(container.querySelector('h1')?.textContent).toBe('Entries');
        expect(
            container.querySelector('[data-slot="pending-page"]')?.textContent,
        ).toBe('pending screen');
    });
});
