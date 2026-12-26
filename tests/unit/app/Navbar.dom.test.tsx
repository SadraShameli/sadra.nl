import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Navbar from '~/app/[locale]/(app)/_components/Navbar';
import { NavMenuEntry } from '~/app/[locale]/(app)/_components/navigation/NavMenuEntry';
import {
    ACCOUNTING_NAV_ENTRY,
    NAV_MENUS,
    type NavEntry,
    type NavMenu,
    NavMenuId,
} from '~/app/[locale]/(app)/_components/navigation/siteNavigation';
import { displayUrl } from '~/lib/displayUrl';
import { HOME_SECTIONS, HomeSectionId } from '~/lib/site/homeSections';
import { routes } from '~/lib/site/routes';

import { navigationLabel } from './navigationLabel';

const navigation = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
    usePathname: () => navigation.pathname,
}));

const SENSOR_HUB_HREF = '/#project-sensor-hub';
const PORTFOLIO_TRIGGER_BOX = new DOMRect(320, 8, 96, 40);
const SENSOR_HUB_TRIGGER_BOX = new DOMRect(416, 8, 96, 40);
const VIEWPORT_HEIGHT = 1000;

class SilentResizeObserver {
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

function activeEntry(): HTMLElement {
    const [active, ...others] = entriesIn(document.body).filter(
        (entry) => entry.dataset.active === 'true',
    );
    if (active === undefined || others.length > 0) {
        throw new Error('expected exactly one active entry');
    }
    return active;
}

function desktopList(): HTMLElement {
    const list = document.querySelector<HTMLElement>(
        'nav[aria-label="Main"] ul',
    );
    if (list === null) throw new Error('no desktop navbar list');
    return list;
}

function desktopTrigger(label: string): HTMLButtonElement {
    const trigger = [...desktopList().querySelectorAll('button')].find(
        (candidate) => candidate.textContent === label,
    );
    if (trigger === undefined) throw new Error(`no ${label} trigger`);
    return trigger;
}

function entriesIn(scope: HTMLElement): HTMLElement[] {
    return [...scope.querySelectorAll<HTMLElement>(':scope [data-entry]')];
}

function entryPane(entry: HTMLElement): HTMLElement {
    const paneId = entryRow(entry).getAttribute('aria-controls') ?? '';
    const pane = entry.querySelector<HTMLElement>(`#${CSS.escape(paneId)}`);
    if (pane === null) throw new Error('the row controls no pane');
    return pane;
}

function entryRow(entry: HTMLElement): HTMLButtonElement {
    const row = entry.querySelector('button');
    if (row === null) throw new Error('entry has no row');
    return row;
}

function homeLink(): HTMLAnchorElement {
    const link = document.querySelector<HTMLAnchorElement>(
        'a[aria-label="Home"]',
    );
    if (link === null) throw new Error('no Home link');
    return link;
}

function hrefText(href: NavEntry['href']): string {
    return typeof href === 'string'
        ? href
        : `${href.pathname ?? ''}#${href.hash ?? ''}`;
}

function indicator(): HTMLElement {
    const span = document.querySelector<HTMLElement>(
        'nav[aria-label="Main"] div > span[aria-hidden]',
    );
    if (span === null) throw new Error('no sliding indicator');
    return span;
}

function navMenu(id: NavMenuId): NavMenu {
    const menu = NAV_MENUS.find((candidate) => candidate.id === id);
    if (menu === undefined) throw new Error(`no ${id} menu`);
    return menu;
}

async function nextFrame(): Promise<void> {
    await new Promise((resolve) => requestAnimationFrame(resolve));
}

function phoneMenu(): HTMLElement {
    const menu = document.querySelector<HTMLElement>(
        '[data-slot="popover-content"]',
    );
    if (menu === null) throw new Error('the phone menu is closed');
    return menu;
}

function phoneTrigger(label: string): HTMLButtonElement {
    const trigger = [
        ...phoneMenu().querySelectorAll<HTMLButtonElement>(
            '[data-slot="accordion-trigger"]',
        ),
    ].find((candidate) => candidate.textContent === label);
    if (trigger === undefined) throw new Error(`no phone ${label} trigger`);
    return trigger;
}

function placeSections(activeSection: HomeSectionId | null): void {
    const activeIndex = HOME_SECTIONS.findIndex(
        (section) => section.id === activeSection,
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
        function (this: HTMLElement) {
            const sectionIndex = HOME_SECTIONS.findIndex(
                (section) => document.querySelector(`#${section.id}`) === this,
            );
            if (sectionIndex !== -1) {
                const top =
                    sectionIndex <= activeIndex ? 0 : VIEWPORT_HEIGHT * 2;
                return new DOMRect(0, top, 1200, VIEWPORT_HEIGHT);
            }
            if (this instanceof HTMLButtonElement) {
                if (this.textContent === 'Portfolio')
                    return PORTFOLIO_TRIGGER_BOX;
                if (this.textContent === 'Sensor Hub')
                    return SENSOR_HUB_TRIGGER_BOX;
            }
            return new DOMRect(0, 0, 0, 0);
        },
    );
}

function tileLink(tile: HTMLElement): HTMLAnchorElement {
    const link = tile.querySelector('a');
    if (link === null) throw new Error('tile has no link');
    return link;
}

describe('Navbar', () => {
    let container: HTMLDivElement;
    let root: Root;

    async function render(pathname: string): Promise<void> {
        navigation.pathname = pathname;
        await act(async () => {
            root.render(
                <Navbar
                    accountMenu={null}
                    menuExtras={{
                        [NavMenuId.Tools]: (
                            <NavMenuEntry entry={ACCOUNTING_NAV_ENTRY} />
                        ),
                    }}
                />,
            );
            await nextFrame();
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('ResizeObserver', SilentResizeObserver);
        vi.stubGlobal('innerHeight', VIEWPORT_HEIGHT);
        for (const section of HOME_SECTIONS) {
            const element = document.createElement('section');
            element.id = section.id;
            document.body.append(element);
        }
        placeSections(null);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('renders every navigation group as a dropdown and links Sensor Hub to its project', async () => {
        await render(routes.home);
        expect(
            [...desktopList().querySelectorAll('button')].map(
                (trigger) => trigger.textContent,
            ),
        ).toEqual(['Portfolio', 'Sensor Hub', 'Tools', 'About']);
        await act(async () => {
            desktopTrigger('Sensor Hub').click();
            await nextFrame();
        });
        expect(
            document.querySelector(`a[href="${CSS.escape(SENSOR_HUB_HREF)}"]`),
        ).not.toBeNull();
    });

    async function openMenu(label: string): Promise<HTMLElement[]> {
        await render(routes.home);
        await act(async () => {
            desktopTrigger(label).click();
            await nextFrame();
        });
        return entriesIn(document.body);
    }

    it('opens Tools on its first row, with the streamed extra as the last one', async () => {
        const entries = await openMenu('Tools');
        const expected = [
            ...navMenu(NavMenuId.Tools).entries,
            ACCOUNTING_NAV_ENTRY,
        ];
        expect(entries.map((entry) => entry.dataset.entry)).toEqual(
            expected.map((entry) => entry.id),
        );
        expect(activeEntry()).toBe(entries[0]);
    });

    it('keeps extras out of the menus that were given none', async () => {
        const entries = await openMenu('Portfolio');
        expect(entries.map((entry) => entry.dataset.entry)).toEqual(
            navMenu(NavMenuId.Portfolio).entries.map((entry) => entry.id),
        );
    });

    it('names, describes and links every entry of Tools with its pages', async () => {
        const elements = await openMenu('Tools');
        for (const [index, entry] of navMenu(
            NavMenuId.Tools,
        ).entries.entries()) {
            const element = elements[index];
            if (element === undefined) throw new Error(`no ${entry.id}`);
            const pane = entryPane(element);
            const [title, ...pages] = pane.querySelectorAll('a');
            expect(entryRow(element).textContent).toBe(
                navigationLabel(entry.labelKey),
            );
            expect(title?.textContent).toBe(navigationLabel(entry.labelKey));
            expect(title?.getAttribute('href')).toBe(hrefText(entry.href));
            expect(pane.textContent).toContain(
                navigationLabel(entry.descriptionKey),
            );
            expect(
                pages.map((page) => [
                    page.textContent,
                    page.getAttribute('href'),
                ]),
            ).toEqual(
                entry.links.map((page) => [
                    navigationLabel(page.labelKey),
                    hrefText(page.href),
                ]),
            );
        }
    });

    it.each([
        ['Portfolio', NavMenuId.Portfolio],
        ['Sensor Hub', NavMenuId.SensorHub],
        ['About', NavMenuId.About],
    ])(
        'shows %s as a plain list with each entry and its own site',
        async (label, id) => {
            const elements = await openMenu(label);
            expect(
                elements.map((element) => [
                    [...element.querySelectorAll('a')].map((link) => [
                        link.textContent,
                        link.getAttribute('href'),
                    ]),
                    element.querySelector('p')?.textContent,
                ]),
            ).toEqual(
                navMenu(id).entries.map((entry) => [
                    [
                        [navigationLabel(entry.labelKey), hrefText(entry.href)],
                        ...(entry.site === undefined
                            ? []
                            : [[displayUrl(entry.site), entry.site]]),
                    ],
                    navigationLabel(entry.descriptionKey),
                ]),
            );
        },
    );

    it.each([
        [
            'focusing',
            (row: HTMLButtonElement) => {
                row.focus();
            },
        ],
        [
            'hovering',
            (row: HTMLButtonElement) => {
                row.dispatchEvent(
                    new PointerEvent('pointerover', { bubbles: true }),
                );
            },
        ],
        [
            'tapping',
            (row: HTMLButtonElement) => {
                row.click();
            },
        ],
    ])('shows the pages of another row when %s it', async (_, choose) => {
        const [first, second] = await openMenu('Tools');
        if (first === undefined || second === undefined) {
            throw new Error('Tools has too few rows');
        }
        expect(entryPane(second).classList.contains('invisible')).toBe(true);
        act(() => {
            choose(entryRow(second));
        });
        expect(activeEntry()).toBe(second);
        expect(entryRow(second).getAttribute('aria-expanded')).toBe('true');
        expect(entryPane(second).classList.contains('invisible')).toBe(false);
        expect(entryPane(first).classList.contains('invisible')).toBe(true);
    });

    it('puts the pages of a row right after it in the tab order', async () => {
        const [first, second] = await openMenu('Tools');
        if (first === undefined || second === undefined) {
            throw new Error('Tools has too few rows');
        }
        const order = [...document.querySelectorAll('button, a')];
        const lastPage = [...entryPane(first).querySelectorAll('a')].at(-1);
        if (lastPage === undefined) throw new Error('no pages');
        expect(order.indexOf(entryRow(second))).toBe(
            order.indexOf(lastPage) + 1,
        );
    });

    it('closes the menu when the focus moves on to the home button', async () => {
        await openMenu('Tools');
        act(() => {
            homeLink().focus();
        });
        expect(desktopTrigger('Tools').getAttribute('aria-expanded')).toBe(
            'false',
        );
    });

    it('moves the arrow-key focus across all dropdown triggers', async () => {
        await render(routes.home);
        const portfolio = desktopTrigger('Portfolio');
        portfolio.focus();
        await act(async () => {
            portfolio.dispatchEvent(
                new KeyboardEvent('keydown', {
                    bubbles: true,
                    key: 'ArrowRight',
                }),
            );
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(document.activeElement).toBe(desktopTrigger('Sensor Hub'));
        await act(async () => {
            desktopTrigger('Sensor Hub').dispatchEvent(
                new KeyboardEvent('keydown', {
                    bubbles: true,
                    key: 'ArrowRight',
                }),
            );
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(document.activeElement).toBe(desktopTrigger('Tools'));
    });

    it.each([
        {
            box: PORTFOLIO_TRIGGER_BOX,
            label: 'Portfolio',
            section: HomeSectionId.Portfolio,
        },
        {
            box: SENSOR_HUB_TRIGGER_BOX,
            label: 'Sensor Hub',
            section: HomeSectionId.SensorHub,
        },
        {
            box: SENSOR_HUB_TRIGGER_BOX,
            label: 'Sensor Hub',
            section: HomeSectionId.Readings,
        },
        {
            box: SENSOR_HUB_TRIGGER_BOX,
            label: 'Sensor Hub',
            section: HomeSectionId.Recordings,
        },
    ])(
        'marks the menu and slides the indicator under it while $section is on screen',
        async ({ box, label, section }) => {
            placeSections(section);
            await render(routes.home);
            expect(desktopTrigger(label).getAttribute('aria-current')).toBe(
                'location',
            );
            expect(indicator().style.opacity).toBe('1');
            expect(indicator().style.width).toBe(`${String(box.width)}px`);
            expect(indicator().style.transform).toBe(
                `translate(${String(box.x)}px, ${String(box.y)}px)`,
            );
        },
    );

    it('leaves Sensor Hub unmarked on the home top and on other pages', async () => {
        await render(routes.home);
        expect(homeLink().getAttribute('aria-current')).toBe('location');
        expect(desktopTrigger('Sensor Hub').hasAttribute('aria-current')).toBe(
            false,
        );
        await render(routes.propCalculator.simulator);
        expect(desktopTrigger('Sensor Hub').hasAttribute('aria-current')).toBe(
            false,
        );
    });

    it('shows the phone Tools menu as a two-up grid of tiles', async () => {
        await render(routes.home);
        const toggle = document.querySelector<HTMLButtonElement>(
            'button[aria-label="Open menu"]',
        );
        if (toggle === null) throw new Error('no phone menu toggle');
        await act(async () => {
            toggle.click();
            await nextFrame();
        });
        expect(
            [
                ...phoneMenu().querySelectorAll(
                    '[data-slot="accordion-trigger"]',
                ),
            ].map((trigger) => trigger.textContent),
        ).toEqual(['Portfolio', 'Sensor Hub', 'Tools', 'About']);
        await act(async () => {
            phoneTrigger('Tools').click();
            await nextFrame();
        });
        const tiles = entriesIn(phoneMenu());
        const grid = tiles[0]?.parentElement;
        expect(grid?.className).toContain('grid-cols-[1fr_1fr]');
        expect(tiles.map((tile) => tileLink(tile).textContent)).toEqual([
            ...navMenu(NavMenuId.Tools).entries.map((entry) =>
                navigationLabel(entry.labelKey),
            ),
            navigationLabel(ACCOUNTING_NAV_ENTRY.labelKey),
        ]);
        for (const tile of tiles) {
            expect(tileLink(tile).className).toContain('after:inset-0');
        }
    });
});
