import { describe, expect, it } from 'vitest';

import {
    ACCOUNTING_NAV_ENTRY,
    HOME_SECTION_MENU,
    NAV_MENUS,
    type NavEntry,
    NavEntryId,
    navEntryPages,
    type NavLink,
    type NavMenu,
    navMenuForPath,
    NavMenuId,
    RESUME_NAV_ENTRY,
} from '~/app/[locale]/(app)/_components/navigation/siteNavigation';
import { type NavigationKey } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    ACCOUNTING_NAV,
    ACCOUNTING_TITLE_KEY,
} from '~/app/[locale]/(dashboard)/accounting/_components/AccountingSection';
import { LIFTING_NAV } from '~/app/[locale]/(dashboard)/lifting/_components/liftingNav';
import {
    LINKED_TOOL_CATALOG,
    ToolId,
} from '~/app/[locale]/(dashboard)/prop-calculator/_components/toolCatalog';
import { ACCOUNTS_NAV_ITEMS } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountsNavItems';
import { TRADE_CHECKLIST_NAV } from '~/app/[locale]/(dashboard)/trade-checklist/_components/tradeChecklistNav';
import { siteTools, ToolTicker } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';
import { routes, sameOriginRoute } from '~/lib/site/routes';

import { navigationLabel } from '../navigationLabel';

interface PathItem {
    readonly href: string;
    readonly labelKey: NavigationKey;
}

const PUBLIC_TOOLS: readonly NavEntryId[] = [
    NavEntryId.PropCalculator,
    NavEntryId.PropAccounts,
    NavEntryId.TradeChecklist,
    NavEntryId.Lifting,
];

function menuHrefs({ entries, overview }: NavMenu): string[] {
    return entries
        .flatMap((entry) => [entry, ...navEntryPages(entry, overview)])
        .map(({ href }) =>
            typeof href === 'string'
                ? href
                : `${href.pathname ?? ''}#${href.hash ?? ''}`,
        );
}

function navMenu(id: NavMenuId): NavMenu {
    const menu = NAV_MENUS.find((entry) => entry.id === id);
    if (menu === undefined) throw new Error(`no navbar menu ${id}`);
    return menu;
}

function pathLinksOf(items: readonly PathItem[]): NavLink[] {
    return items.map((item) => ({
        href: sameOriginRoute(item.href, ''),
        labelKey: item.labelKey,
    }));
}

function siteToolDescription(ticker: ToolTicker): string | undefined {
    return siteTools.find((tool) => tool.ticker === ticker)?.descriptionKey;
}

function toolsEntries(): readonly NavEntry[] {
    return navMenu(NavMenuId.Tools).entries;
}

function toolsEntry(id: NavEntryId): NavEntry {
    const entry = toolsEntries().find((candidate) => candidate.id === id);
    if (entry === undefined) throw new Error(`no tool ${id}`);
    return entry;
}

describe('the navbar items', () => {
    it('reads Tools, Portfolio, Sensor Hub, About from left to right', () => {
        expect(NAV_MENUS.map((item) => item.id)).toEqual([
            NavMenuId.Tools,
            NavMenuId.Portfolio,
            NavMenuId.SensorHub,
            NavMenuId.About,
        ]);
    });

    it.each([
        [
            NavMenuId.Portfolio,
            [
                '/#portfolio',
                '/#project-trading-bot',
                '/#project-sensor-hub',
                '/#project-project-ai',
                '/#project-mino-markt',
            ],
        ],
        [
            NavMenuId.SensorHub,
            [
                '/#project-sensor-hub',
                '/#sensor-hub',
                '/#readings',
                '/#recordings',
            ],
        ],
        [
            NavMenuId.About,
            [
                '/#about',
                routes.contact,
                routes.legal.privacy,
                routes.legal.terms,
            ],
        ],
    ])('still reaches every page the %s menu had before', (id, hrefs) => {
        const reached = menuHrefs(navMenu(id));
        expect(new Set(reached)).toEqual(new Set(hrefs));
    });

    it('describes every entry of every menu in one line', () => {
        for (const entry of [
            ...NAV_MENUS.flatMap((menu) => menu.entries),
            ACCOUNTING_NAV_ENTRY,
            RESUME_NAV_ENTRY,
        ]) {
            expect(navigationLabel(entry.labelKey).trim()).not.toBe('');
            expect(navigationLabel(entry.descriptionKey).trim()).not.toBe('');
            expect(navigationLabel(entry.descriptionKey)).not.toContain('\n');
        }
    });

    it('lists the featured projects in Portfolio and highlights it for that section', () => {
        expect(
            navMenu(NavMenuId.Portfolio).entries.map(({ labelKey }) =>
                navigationLabel(labelKey),
            ),
        ).toEqual(['TradingBot', 'Sensor Hub', 'Project A.I.', 'Mino Markt']);
        expect(HOME_SECTION_MENU[HomeSectionId.Portfolio]).toBe(
            NavMenuId.Portfolio,
        );
    });

    it('gives an entry without pages one link to itself and names where it goes', () => {
        const [aboutMe, contact] = navMenu(NavMenuId.About).entries;
        if (contact === undefined) throw new Error('no contact entry');
        expect(navEntryPages(aboutMe, undefined)).toEqual([
            { href: aboutMe.href, labelKey: 'menu.viewOnHomepage' },
        ]);
        expect(navEntryPages(contact, undefined)).toEqual([
            { href: contact.href, labelKey: 'menu.openPage' },
        ]);
    });
});

describe('the Tools entries', () => {
    it('shows the four public products in order', () => {
        expect(toolsEntries().map((product) => product.id)).toEqual(
            PUBLIC_TOOLS,
        );
    });

    it('gives every product a name, a one-line description and a landing page', () => {
        for (const product of [...toolsEntries(), ACCOUNTING_NAV_ENTRY]) {
            expect(
                navigationLabel(product.labelKey).trim().length,
            ).toBeGreaterThan(0);
            expect(
                navigationLabel(product.descriptionKey).trim().length,
            ).toBeGreaterThan(0);
            expect(navigationLabel(product.descriptionKey)).not.toContain('\n');
            expect(product.links.length).toBeGreaterThan(0);
        }
        expect(
            toolsEntries().map((product) => [product.id, product.href]),
        ).toEqual([
            [NavEntryId.PropCalculator, routes.propCalculator.index],
            [NavEntryId.PropAccounts, routes.propCalculator.accounts.index],
            [NavEntryId.TradeChecklist, routes.tradeChecklist.index],
            [NavEntryId.Lifting, routes.lifting.index],
        ]);
    });

    it('reuses the site tool descriptions for the calculator, the checklist and the lifting tracker', () => {
        expect(toolsEntry(NavEntryId.PropCalculator).descriptionKey).toBe(
            siteToolDescription(ToolTicker.PropCalculator),
        );
        expect(toolsEntry(NavEntryId.TradeChecklist).descriptionKey).toBe(
            siteToolDescription(ToolTicker.Checklist),
        );
        expect(toolsEntry(NavEntryId.Lifting).descriptionKey).toBe(
            siteToolDescription(ToolTicker.Lifting),
        );
    });

    it('lists the four featured calculator tools, then All tools on the hub', () => {
        const featured = LINKED_TOOL_CATALOG.filter((entry) => entry.featured);
        expect(featured.map((entry) => entry.id)).toEqual([
            ToolId.Simulator,
            ToolId.Compare,
            ToolId.Bankroll,
            ToolId.StrategyLab,
        ]);
        expect(toolsEntry(NavEntryId.PropCalculator).links).toEqual([
            ...pathLinksOf(
                featured.map((entry) => ({
                    href: entry.route,
                    labelKey: entry.labelKey,
                })),
            ),
            {
                href: sameOriginRoute(routes.propCalculator.index, ''),
                labelKey: 'calculatorTools.allTools',
            },
        ]);
    });

    it('reads each product list from the section nav of that product', () => {
        expect(toolsEntry(NavEntryId.PropAccounts).links).toEqual(
            pathLinksOf(ACCOUNTS_NAV_ITEMS),
        );
        expect(toolsEntry(NavEntryId.TradeChecklist).links).toEqual(
            pathLinksOf(TRADE_CHECKLIST_NAV),
        );
        expect(toolsEntry(NavEntryId.Lifting).links).toEqual(
            pathLinksOf(LIFTING_NAV),
        );
        expect(ACCOUNTING_NAV_ENTRY.links).toEqual(pathLinksOf(ACCOUNTING_NAV));
    });

    it('keeps the accounting importer out of the public entries', () => {
        expect(ACCOUNTING_NAV_ENTRY).toMatchObject({
            href: routes.accounting.index,
            id: NavEntryId.Accounting,
            labelKey: ACCOUNTING_TITLE_KEY,
        });
        expect(
            toolsEntries().some(
                (product) => product.id === NavEntryId.Accounting,
            ),
        ).toBe(false);
    });
});

describe('the navbar highlight', () => {
    it('highlights Sensor Hub for the sensor hub, readings and recordings sections', () => {
        expect(HOME_SECTION_MENU[HomeSectionId.SensorHub]).toBe(
            NavMenuId.SensorHub,
        );
        expect(HOME_SECTION_MENU[HomeSectionId.Readings]).toBe(
            NavMenuId.SensorHub,
        );
        expect(HOME_SECTION_MENU[HomeSectionId.Recordings]).toBe(
            NavMenuId.SensorHub,
        );
        expect(HOME_SECTION_MENU[HomeSectionId.Tools]).toBe(NavMenuId.Tools);
        expect(HOME_SECTION_MENU[HomeSectionId.About]).toBe(NavMenuId.About);
    });

    it('maps every product page to Tools and the other pages to their menu', () => {
        expect(navMenuForPath(routes.propCalculator.simulator)).toBe(
            NavMenuId.Tools,
        );
        expect(navMenuForPath(routes.propCalculator.accounts.index)).toBe(
            NavMenuId.Tools,
        );
        expect(navMenuForPath(routes.tradeChecklist.journal)).toBe(
            NavMenuId.Tools,
        );
        expect(navMenuForPath(routes.lifting.log)).toBe(NavMenuId.Tools);
        expect(navMenuForPath(routes.accounting.runs)).toBe(NavMenuId.Tools);
        expect(navMenuForPath(routes.resume.index)).toBe(NavMenuId.Portfolio);
        expect(navMenuForPath(routes.contact)).toBe(NavMenuId.About);
        expect(navMenuForPath(routes.legal.privacy)).toBe(NavMenuId.About);
        expect(navMenuForPath('/unknown')).toBeNull();
        expect(navMenuForPath(`${routes.lifting.index}-other`)).toBeNull();
    });
});
