import { describe, expect, it } from 'vitest';

import {
    ACCOUNTING_NAV_PRODUCT,
    HOME_SECTION_MENU,
    NAV_ITEMS,
    type NavItem,
    NavItemKind,
    type NavLink,
    navMenuForPath,
    NavMenuId,
    type NavProduct,
    NavProductId,
} from '~/app/[locale]/(app)/_components/navigation/siteNavigation';
import { type NavigationKey } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    ACCOUNTING_NAV,
    ACCOUNTING_TITLE_KEY,
} from '~/app/[locale]/(app)/accounting/_components/AccountingSection';
import { LIFTING_NAV } from '~/app/[locale]/(app)/lifting/_components/liftingNav';
import {
    LINKED_TOOL_CATALOG,
    ToolId,
} from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { ACCOUNTS_NAV_ITEMS } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountsNavItems';
import { TRADE_CHECKLIST_NAV } from '~/app/[locale]/(app)/trade-checklist/_components/tradeChecklistNav';
import { siteTools, ToolTicker } from '~/lib/site/content';
import { homeSection, HomeSectionId } from '~/lib/site/homeSections';
import { routes, sameOriginRoute } from '~/lib/site/routes';

import { navigationLabel } from '../navigationLabel';

interface PathItem {
    readonly href: string;
    readonly labelKey: NavigationKey;
}

const PUBLIC_PRODUCTS: readonly NavProductId[] = [
    NavProductId.PropCalculator,
    NavProductId.PropAccounts,
    NavProductId.TradeChecklist,
    NavProductId.Lifting,
];

function navItem(id: NavMenuId): NavItem {
    const item = NAV_ITEMS.find((entry) => entry.id === id);
    if (item === undefined) throw new Error(`no navbar item ${id}`);
    return item;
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

function toolsProduct(id: NavProductId): NavProduct {
    const product = toolsProducts().find((entry) => entry.id === id);
    if (product === undefined) throw new Error(`no product ${id}`);
    return product;
}

function toolsProducts(): readonly NavProduct[] {
    const tools = navItem(NavMenuId.Tools);
    if (tools.kind !== NavItemKind.Products) {
        throw new Error('Tools is not a product menu');
    }
    return tools.products;
}

describe('the navbar items', () => {
    it('reads Tools, Portfolio, Sensor Hub, About from left to right', () => {
        expect(NAV_ITEMS.map((item) => item.id)).toEqual([
            NavMenuId.Tools,
            NavMenuId.Portfolio,
            NavMenuId.SensorHub,
            NavMenuId.About,
        ]);
    });

    it('makes Sensor Hub a group menu linked to its portfolio tab and device sections', () => {
        expect(navItem(NavMenuId.SensorHub)).toMatchObject({
            groups: [
                {
                    href: '/#project-sensor-hub',
                    links: [
                        {
                            href: {
                                hash: HomeSectionId.SensorHub,
                                pathname: routes.home,
                            },
                            labelKey: 'menu.deviceOverview',
                        },
                        {
                            href: {
                                hash: HomeSectionId.Readings,
                                pathname: routes.home,
                            },
                            labelKey: 'homeSections.readings',
                        },
                        {
                            href: {
                                hash: HomeSectionId.Recordings,
                                pathname: routes.home,
                            },
                            labelKey: 'homeSections.recordings',
                        },
                    ],
                },
            ],
            id: NavMenuId.SensorHub,
            kind: NavItemKind.Groups,
            labelKey: homeSection(HomeSectionId.SensorHub).labelKey,
        });
    });

    it('keeps Portfolio, Sensor Hub and About as small group menus', () => {
        for (const id of [
            NavMenuId.Portfolio,
            NavMenuId.SensorHub,
            NavMenuId.About,
        ]) {
            const item = navItem(id);
            expect(item.kind).toBe(NavItemKind.Groups);
            if (item.kind !== NavItemKind.Groups) continue;
            expect(item.groups).toHaveLength(1);
            expect(item.groups[0]?.links.length).toBeGreaterThan(0);
        }
    });

    it('links Portfolio to the homepage showcase and each project in it', () => {
        const item = navItem(NavMenuId.Portfolio);
        expect(item.kind).toBe(NavItemKind.Groups);
        if (item.kind !== NavItemKind.Groups) {
            throw new Error('Portfolio is not a group menu');
        }
        expect(item.groups[0]?.href).toEqual({
            hash: HomeSectionId.Portfolio,
            pathname: routes.home,
        });
        expect(
            item.groups[0]?.links.map(({ labelKey }) =>
                navigationLabel(labelKey),
            ),
        ).toEqual(['TradingBot', 'Sensor Hub', 'Project A.I.', 'Mino Markt']);
        expect(HOME_SECTION_MENU[HomeSectionId.Portfolio]).toBe(
            NavMenuId.Portfolio,
        );
    });
});

describe('the Tools product cards', () => {
    it('shows the four public products in order', () => {
        expect(toolsProducts().map((product) => product.id)).toEqual(
            PUBLIC_PRODUCTS,
        );
    });

    it('gives every product a name, a one-line description and a landing page', () => {
        for (const product of [...toolsProducts(), ACCOUNTING_NAV_PRODUCT]) {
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
            toolsProducts().map((product) => [product.id, product.href]),
        ).toEqual([
            [NavProductId.PropCalculator, routes.propCalculator.index],
            [NavProductId.PropAccounts, routes.propCalculator.accounts.index],
            [NavProductId.TradeChecklist, routes.tradeChecklist.index],
            [NavProductId.Lifting, routes.lifting.index],
        ]);
    });

    it('reuses the site tool descriptions for the calculator, the checklist and the lifting tracker', () => {
        expect(toolsProduct(NavProductId.PropCalculator).descriptionKey).toBe(
            siteToolDescription(ToolTicker.PropCalculator),
        );
        expect(toolsProduct(NavProductId.TradeChecklist).descriptionKey).toBe(
            siteToolDescription(ToolTicker.Checklist),
        );
        expect(toolsProduct(NavProductId.Lifting).descriptionKey).toBe(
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
        expect(toolsProduct(NavProductId.PropCalculator).links).toEqual([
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
        expect(toolsProduct(NavProductId.PropAccounts).links).toEqual(
            pathLinksOf(ACCOUNTS_NAV_ITEMS),
        );
        expect(toolsProduct(NavProductId.TradeChecklist).links).toEqual(
            pathLinksOf(TRADE_CHECKLIST_NAV),
        );
        expect(toolsProduct(NavProductId.Lifting).links).toEqual(
            pathLinksOf(LIFTING_NAV),
        );
        expect(ACCOUNTING_NAV_PRODUCT.links).toEqual(
            pathLinksOf(ACCOUNTING_NAV),
        );
    });

    it('keeps the accounting importer out of the public cards', () => {
        expect(ACCOUNTING_NAV_PRODUCT).toMatchObject({
            href: routes.accounting.index,
            id: NavProductId.Accounting,
            labelKey: ACCOUNTING_TITLE_KEY,
        });
        expect(
            toolsProducts().some(
                (product) => product.id === NavProductId.Accounting,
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
