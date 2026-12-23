import { type UrlObject } from 'node:url';

import { type NavigationKey } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    ACCOUNTING_NAV,
    ACCOUNTING_TITLE_KEY,
} from '~/app/[locale]/(app)/accounting/_components/AccountingSection';
import { LIFTING_NAV } from '~/app/[locale]/(app)/lifting/_components/liftingNav';
import { LINKED_TOOL_CATALOG } from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { ACCOUNTS_NAV_ITEMS } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/accountsNavItems';
import { TRADE_CHECKLIST_NAV } from '~/app/[locale]/(app)/trade-checklist/_components/tradeChecklistNav';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import {
    featuredPortfolioProjects,
    siteTool,
    ToolTicker,
} from '~/lib/site/content';
import {
    featuredProjectHref,
    FeaturedProjectId,
} from '~/lib/site/featuredProject';
import {
    homeSection,
    homeSectionHref,
    HomeSectionId,
} from '~/lib/site/homeSections';
import { routes, sameOriginRoute } from '~/lib/site/routes';

export enum NavItemKind {
    Groups = 'groups',
    Products = 'products',
}

export enum NavMenuId {
    About = 'about',
    Portfolio = 'portfolio',
    SensorHub = 'sensor-hub',
    Tools = 'tools',
}

export enum NavProductId {
    Accounting = 'accounting',
    Lifting = 'lifting',
    PropAccounts = 'prop-accounts',
    PropCalculator = 'prop-calculator',
    TradeChecklist = 'trade-checklist',
}

export interface NavGroup {
    readonly href?: NavHref;
    readonly labelKey: NavigationKey;
    readonly links: readonly NavLink[];
}

export type NavItem = NavGroupsMenu | NavProductsMenu;

export interface NavLink {
    readonly href: NavHref;
    readonly labelKey: NavigationKey;
}

export interface NavProduct {
    readonly descriptionKey: NavigationKey;
    readonly href: NavHref;
    readonly id: NavProductId;
    readonly labelKey: NavigationKey;
    readonly links: readonly NavLink[];
}

interface NavGroupsMenu extends NavItemBase {
    readonly groups: readonly NavGroup[];
    readonly kind: NavItemKind.Groups;
}

type NavHref = AppRoute | UrlObject;

interface NavItemBase {
    readonly id: NavMenuId;
    readonly labelKey: NavigationKey;
}

interface NavProductsMenu extends NavItemBase {
    readonly kind: NavItemKind.Products;
    readonly products: readonly NavProduct[];
}

interface PathLink {
    readonly href: string;
    readonly labelKey: NavigationKey;
}

function pathLinks(items: readonly PathLink[]): NavLink[] {
    return items.map((item) => ({
        href: sameOriginRoute(item.href, ''),
        labelKey: item.labelKey,
    }));
}

function siteToolProduct(
    ticker: ToolTicker,
    id: NavProductId,
    links: readonly NavLink[],
): NavProduct {
    const tool = siteTool(ticker);
    return {
        descriptionKey: tool.descriptionKey,
        href: sameOriginRoute(tool.href, ''),
        id,
        labelKey: tool.shortTitleKey,
        links,
    };
}

const TOOLS_NAV_PRODUCTS: readonly NavProduct[] = [
    siteToolProduct(ToolTicker.PropCalculator, NavProductId.PropCalculator, [
        ...pathLinks(
            LINKED_TOOL_CATALOG.filter((entry) => entry.featured).map(
                ({ labelKey, route }) => ({ href: route, labelKey }),
            ),
        ),
        ...pathLinks([
            {
                href: routes.propCalculator.index,
                labelKey: 'calculatorTools.allTools',
            },
        ]),
    ]),
    {
        descriptionKey: 'accounts.description',
        href: sameOriginRoute(routes.propCalculator.accounts.index, ''),
        id: NavProductId.PropAccounts,
        labelKey: 'accounts.title',
        links: pathLinks(ACCOUNTS_NAV_ITEMS),
    },
    siteToolProduct(
        ToolTicker.Checklist,
        NavProductId.TradeChecklist,
        pathLinks(TRADE_CHECKLIST_NAV),
    ),
    siteToolProduct(
        ToolTicker.Lifting,
        NavProductId.Lifting,
        pathLinks(LIFTING_NAV),
    ),
];

export const ACCOUNTING_NAV_PRODUCT: NavProduct = {
    descriptionKey: 'accounting.description',
    href: sameOriginRoute(routes.accounting.index, ''),
    id: NavProductId.Accounting,
    labelKey: ACCOUNTING_TITLE_KEY,
    links: pathLinks(ACCOUNTING_NAV),
};

export const NAV_ITEMS: readonly NavItem[] = [
    {
        id: NavMenuId.Tools,
        kind: NavItemKind.Products,
        labelKey: 'homeSections.tools',
        products: TOOLS_NAV_PRODUCTS,
    },
    {
        groups: [
            {
                href: homeSectionHref(HomeSectionId.Portfolio),
                labelKey: 'menu.selectedProjects',
                links: featuredPortfolioProjects.map(({ id, titleKey }) => ({
                    href: featuredProjectHref(id),
                    labelKey: titleKey,
                })),
            },
        ],
        id: NavMenuId.Portfolio,
        kind: NavItemKind.Groups,
        labelKey: 'homeSections.portfolio',
    },
    {
        groups: [
            {
                href: featuredProjectHref(FeaturedProjectId.SensorHub),
                labelKey: homeSection(HomeSectionId.SensorHub).labelKey,
                links: [
                    {
                        href: homeSectionHref(HomeSectionId.SensorHub),
                        labelKey: 'menu.deviceOverview',
                    },
                    {
                        href: homeSectionHref(HomeSectionId.Readings),
                        labelKey: 'homeSections.readings',
                    },
                    {
                        href: homeSectionHref(HomeSectionId.Recordings),
                        labelKey: 'homeSections.recordings',
                    },
                ],
            },
        ],
        id: NavMenuId.SensorHub,
        kind: NavItemKind.Groups,
        labelKey: homeSection(HomeSectionId.SensorHub).labelKey,
    },
    {
        groups: [
            {
                labelKey: 'homeSections.about',
                links: [
                    {
                        href: homeSectionHref(HomeSectionId.About),
                        labelKey: 'menu.aboutMe',
                    },
                    ...pathLinks([
                        { href: routes.contact, labelKey: 'menu.contact' },
                        {
                            href: routes.legal.privacy,
                            labelKey: 'menu.privacyPolicy',
                        },
                        {
                            href: routes.legal.terms,
                            labelKey: 'menu.termsOfUse',
                        },
                    ]),
                ],
            },
        ],
        id: NavMenuId.About,
        kind: NavItemKind.Groups,
        labelKey: 'homeSections.about',
    },
];

export const RESUME_NAV_GROUP: NavGroup = {
    href: sameOriginRoute(routes.resume.index, ''),
    labelKey: 'menu.resume',
    links: pathLinks([
        { href: routes.resume.index, labelKey: 'menu.pdfResumes' },
    ]),
};

export const HOME_SECTION_MENU: Readonly<Record<HomeSectionId, NavMenuId>> = {
    [HomeSectionId.About]: NavMenuId.About,
    [HomeSectionId.Portfolio]: NavMenuId.Portfolio,
    [HomeSectionId.Readings]: NavMenuId.SensorHub,
    [HomeSectionId.Recordings]: NavMenuId.SensorHub,
    [HomeSectionId.SensorHub]: NavMenuId.SensorHub,
    [HomeSectionId.Tools]: NavMenuId.Tools,
};

const PATH_MENUS: readonly (readonly [string, NavMenuId])[] = [
    [routes.propCalculator.index, NavMenuId.Tools],
    [routes.tradeChecklist.index, NavMenuId.Tools],
    [routes.lifting.index, NavMenuId.Tools],
    [routes.accounting.index, NavMenuId.Tools],
    [routes.resume.index, NavMenuId.Portfolio],
    [routes.contact, NavMenuId.About],
    [routes.legal.privacy, NavMenuId.About],
    [routes.legal.terms, NavMenuId.About],
];

export function navMenuForPath(pathname: string): NavMenuId | null {
    const match = PATH_MENUS.find(
        ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
    return match === undefined ? null : match[1];
}
