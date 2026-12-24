import { act, startTransition } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const navigation = vi.hoisted(() => ({
    replace: vi.fn<(href: string, options: { scroll: boolean }) => void>(),
    search: 'tab=money',
}));

vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace: navigation.replace }),
    useSearchParams: () => new URLSearchParams(navigation.search),
}));

import { PageTabs, PageTabsVariant, UrlPageTabs } from '~/components/PageTabs';

const TABS = [
    { content: <p>Alerts</p>, label: 'Today', value: 'today' },
    { content: <p>Cash by month</p>, label: 'Money', value: 'money' },
] as const;

describe('URL page tabs', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        navigation.replace.mockReset();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <UrlPageTabs
                    defaultValue="today"
                    searchParameter="tab"
                    tabs={TABS}
                />,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function tab(label: string): HTMLButtonElement {
        const found = [
            ...container.querySelectorAll<HTMLButtonElement>(
                ':scope [role="tab"]',
            ),
        ].find((candidate) => candidate.textContent === label);
        if (found === undefined) throw new Error(`no ${label} tab`);
        return found;
    }

    function listVariant(): string | undefined {
        return container.querySelector<HTMLElement>(':scope [role="tablist"]')
            ?.dataset.variant;
    }

    it('opens on the tab named in the URL', () => {
        expect(tab('Money').getAttribute('aria-selected')).toBe('true');
        expect(container.textContent).toContain('Cash by month');
    });

    it('drops the parameter when the default tab is chosen', () => {
        act(() => {
            tab('Today').dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
        expect(navigation.replace).toHaveBeenCalledWith('?', {
            scroll: false,
        });
    });

    it('keeps the pill strip unless a page asks for the underlined one', () => {
        expect(listVariant()).toBe('default');
        act(() => {
            root.render(
                <PageTabs
                    defaultValue="today"
                    tabs={TABS}
                    variant={PageTabsVariant.Underlined}
                />,
            );
        });
        expect(listVariant()).toBe('line');
    });

    it('opens the chosen tab before the navigation has finished', async () => {
        const pending = Promise.withResolvers<undefined>();
        navigation.replace.mockImplementation(() => {
            startTransition(() => pending.promise);
        });
        act(() => {
            tab('Today').dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
        expect(tab('Today').getAttribute('aria-selected')).toBe('true');
        expect(container.textContent).toContain('Alerts');
        await act(async () => {
            pending.resolve(undefined);
            await pending.promise;
        });
    });

    it('rings an underlined tab for the keyboard but not for a click', () => {
        act(() => {
            root.render(
                <PageTabs
                    defaultValue="today"
                    tabs={TABS}
                    variant={PageTabsVariant.Underlined}
                />,
            );
        });
        expect(tab('Money').className).toContain('focus-visible:ring-2');
        act(() => {
            tab('Money').dispatchEvent(
                new MouseEvent('pointerdown', { bubbles: true, button: 0 }),
            );
        });
        expect(tab('Money').className).toContain('focus-visible:ring-0');
        act(() => {
            tab('Money').dispatchEvent(
                new KeyboardEvent('keydown', {
                    bubbles: true,
                    key: 'ArrowLeft',
                }),
            );
        });
        expect(tab('Money').className).toContain('focus-visible:ring-2');
    });
});
