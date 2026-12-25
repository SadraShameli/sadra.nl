import { act, Suspense, use } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const navigation = vi.hoisted(() => ({ search: 'tab=money' }));

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(navigation.search),
}));

import {
    PageTabs,
    PendingUrlPageTabs,
    UrlPageTabs,
} from '~/components/PageTabs';
import { showAskedTab } from '~/components/showAskedTab';

const TABS = [
    { content: <p>Alerts</p>, label: 'Today', value: 'today' },
    { content: <p>Cash by month</p>, label: 'Money', value: 'money' },
] as const;

const ADDRESS_TABS = (
    <UrlPageTabs defaultValue="today" searchParameter="tab" tabs={TABS} />
);

describe('URL page tabs', () => {
    let container: HTMLDivElement;
    let root: Root;
    const replaceState = vi.spyOn(window.history, 'replaceState');

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        navigation.search = 'tab=money';
        window.history.replaceState(null, '', '?tab=money&view=1');
        replaceState.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(ADDRESS_TABS);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function tab(label: string): HTMLElement {
        const found = [
            ...container.querySelectorAll<HTMLElement>(':scope [role="tab"]'),
        ].find((candidate) => candidate.textContent === label);
        if (found === undefined) throw new Error(`no ${label} tab`);
        return found;
    }

    function chooseToday(): void {
        act(() => {
            tab('Today').dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
    }

    it('opens on the tab named in the URL', () => {
        expect(tab('Money').getAttribute('aria-selected')).toBe('true');
        expect(container.textContent).toContain('Cash by month');
    });

    it('drops only its own parameter when the default tab is chosen', () => {
        chooseToday();
        expect(replaceState).toHaveBeenCalledWith(null, '', '?view=1');
        expect(tab('Today').getAttribute('aria-selected')).toBe('true');
        expect(container.textContent).toContain('Alerts');
    });

    it('follows the address when it changes later, as with the back button', () => {
        chooseToday();
        navigation.search = 'tab=money&from=back';
        act(() => {
            root.render(
                <UrlPageTabs
                    defaultValue="today"
                    searchParameter="tab"
                    tabs={[...TABS]}
                />,
            );
        });
        expect(tab('Money').getAttribute('aria-selected')).toBe('true');
    });

    function followAddress(search: string): void {
        window.history.replaceState(null, '', `?${search}`);
        replaceState.mockClear();
        rerenderAt(search);
    }

    function rerenderAt(search: string): void {
        navigation.search = search;
        act(() => {
            root.render(
                <UrlPageTabs
                    defaultValue="today"
                    searchParameter="tab"
                    tabs={[...TABS]}
                />,
            );
        });
    }

    function choose(label: string): void {
        act(() => {
            tab(label).dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
        rerenderAt(window.location.search.slice(1));
    }

    function shownTab(): null | string | undefined {
        return container.querySelector(
            ':scope [role="tab"][aria-selected="true"]',
        )?.textContent;
    }

    it.each(['tab=money', 'tab=money&view=1'])(
        'opens the tab of a link to exactly the address %s it was changed on',
        (address) => {
            followAddress(address);
            choose('Today');
            expect(shownTab()).toBe('Today');
            followAddress(address);
            expect(shownTab()).toBe('Money');
            expect(container.textContent).toContain('Cash by month');
        },
    );

    it.each(['', 'view=1'])(
        'opens the first tab of a link to the page itself at "%s"',
        (address) => {
            followAddress(address);
            choose('Money');
            expect(shownTab()).toBe('Money');
            followAddress(address);
            expect(shownTab()).toBe('Today');
            choose('Money');
            expect(shownTab()).toBe('Money');
            expect(new URLSearchParams(window.location.search).get('tab')).toBe(
                'money',
            );
        },
    );

    it('follows back and forward over the same addresses again and again', () => {
        followAddress('');
        choose('Money');
        for (const [address, label] of [
            ['', 'Today'],
            ['tab=money', 'Money'],
            ['', 'Today'],
            ['tab=money', 'Money'],
        ] as const) {
            followAddress(address);
            expect(shownTab()).toBe(label);
        }
    });

    it('leaves the address alone for the tab that is already shown', () => {
        followAddress('tab=money&view=1');
        choose('Today');
        followAddress('tab=money&view=1');
        choose('Money');
        act(() => {
            tab('Money').dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: ' ' }),
            );
        });
        expect(replaceState).not.toHaveBeenCalled();
        expect(window.location.search).toBe('?tab=money&view=1');
        expect(shownTab()).toBe('Money');
    });

    it('is a link before the page is interactive, so an early click still opens the tab', () => {
        const server = document.createElement('div');
        server.innerHTML = renderToString(ADDRESS_TABS);
        expect(
            [...server.querySelectorAll('[role="tab"]')].map((link) =>
                link.getAttribute('href'),
            ),
        ).toEqual(['?', '?tab=money']);
    });

    it('takes the focus of a press without the ring of the keyboard', () => {
        const focus = vi.spyOn(tab('Today'), 'focus');
        chooseToday();
        expect(focus.mock.calls[0]).toEqual([{ focusVisible: false }]);
    });

    it('does not leave the page on a normal click', () => {
        const event = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
        });
        act(() => {
            tab('Today').dispatchEvent(event);
        });
        expect(event.defaultPrevented).toBe(true);
    });

    it('marks the chosen tab at once and keeps the old content until the new content is ready', async () => {
        const ready = Promise.withResolvers<string>();
        function Slow() {
            return <p>{use(ready.promise)}</p>;
        }
        await act(async () => {
            root.render(
                <Suspense>
                    <PageTabs
                        defaultValue="today"
                        tabs={[
                            TABS[0],
                            {
                                content: <Slow />,
                                label: 'Money',
                                value: 'money',
                            },
                        ]}
                    />
                </Suspense>,
            );
        });
        await act(async () => {
            tab('Money').dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
        expect(tab('Money').getAttribute('aria-selected')).toBe('true');
        const shown = container.querySelector(
            '[role="tabpanel"]:not([hidden])',
        );
        expect(shown?.textContent).toBe('Alerts');
        expect(shown?.getAttribute('aria-busy')).toBe('true');
        await act(async () => {
            ready.resolve('Figures');
            await ready.promise;
        });
        expect(
            container.querySelector('[role="tabpanel"]:not([hidden])')
                ?.textContent,
        ).toBe('Figures');
    });
});

describe('the tabs of a page that still loads', () => {
    const PENDING_TABS = (
        <PendingUrlPageTabs
            defaultValue="today"
            searchParameter="tab"
            tabs={TABS}
        />
    );
    let page: HTMLDivElement;

    function openAddress(search: string): void {
        window.history.replaceState(null, '', search);
        page = document.createElement('div');
        page.innerHTML = renderToString(PENDING_TABS);
        document.body.append(page);
        vi.spyOn(document, 'currentScript', 'get').mockReturnValue(
            page.querySelector('script'),
        );
        showAskedTab('tab');
    }

    function selected(): (null | string)[] {
        return [
            ...page.querySelectorAll('[role="tab"][data-state="active"]'),
        ].map((tab) => tab.textContent);
    }

    function shownText(): string | undefined {
        return page.querySelector('[role="tabpanel"]:not([hidden])')
            ?.textContent;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    });

    afterEach(() => {
        page.remove();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('shows the first tab with its content without a tab in the address', () => {
        openAddress('?view=1');
        expect(selected()).toEqual(['Today']);
        expect(shownText()).toBe('Alerts');
    });

    it('marks the asked tab before the page is interactive and shows no content of another tab', () => {
        openAddress('?tab=money');
        expect(selected()).toEqual(['Money']);
        expect(shownText()).toBe('');
    });

    it('keeps the first tab for a tab that does not exist', () => {
        openAddress('?tab=nonsense');
        expect(selected()).toEqual(['Today']);
        expect(shownText()).toBe('Alerts');
    });

    it('stays on the asked tab when React takes over', async () => {
        const reported = vi.spyOn(console, 'error');
        openAddress('?tab=money');
        const root = await act(async () => hydrateRoot(page, PENDING_TABS));
        expect(selected()).toEqual(['Money']);
        expect(shownText()).toBe('');
        expect(reported).not.toHaveBeenCalled();
        act(() => {
            root.unmount();
        });
    });

    it('opens on the asked tab with its own content after a click on a link', () => {
        navigation.search = 'tab=money';
        page = document.createElement('div');
        const root = createRoot(page);
        act(() => {
            root.render(PENDING_TABS);
        });
        expect(selected()).toEqual(['Money']);
        expect(shownText()).toBe('Cash by month');
        act(() => {
            root.unmount();
        });
    });
});
