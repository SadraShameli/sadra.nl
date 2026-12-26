import { type UrlObject } from 'node:url';

import { type NavigationKey } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    ACCOUNTING_NAV,
    ACCOUNTING_TITLE_KEY,
} from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingSection';
import { LIFTING_NAV } from '~/app/[locale]/(dashboard)/profile/lifting/_components/liftingNav';
import { LINKED_TOOL_CATALOG } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ACCOUNTS_NAV_ITEMS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountsNavItems';
import { TRADE_CHECKLIST_NAV } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/tradeChecklistNav';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import {
    type ExternalUrl,
    type FeaturedPortfolioProject,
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

export enum NavEntryId {
    AboutMe = 'about-me',
    Accounting = 'accounting',
    Contact = 'contact',
    DeviceOverview = 'device-overview',
    IranBook = 'iran-book',
    Lifting = 'lifting',
    MinoMarkt = 'mino-markt',
    Privacy = 'privacy',
    ProjectAI = 'project-ai',
    PropAccounts = 'prop-accounts',
    PropCalculator = 'prop-calculator',
    Readings = 'readings',
    Recordings = 'recordings',
    SelectedProjects = 'selected-projects',
    SensorHub = 'sensor-hub',
    ShiftPilot = 'shift-pilot',
    Terms = 'terms',
    TradeChecklist = 'trade-checklist',
    TradingBot = 'trading-bot',
}

export enum NavMenuId {
    About = 'about',
    Portfolio = 'portfolio',
    SensorHub = 'sensor-hub',
    Tools = 'tools',
}

export interface NavEntry {
    readonly descriptionKey: NavigationKey;
    readonly href: NavHref;
    readonly id: NavEntryId;
    readonly labelKey: NavigationKey;
    readonly links: readonly NavLink[];
    readonly site?: ExternalUrl;
}

export interface NavLink {
    readonly href: NavHref;
    readonly labelKey: NavigationKey;
}

export interface NavMenu {
    readonly entries: readonly [NavEntry, ...NavEntry[]];
    readonly id: NavMenuId;
    readonly labelKey: NavigationKey;
}

type NavHref = AppRoute | UrlObject;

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

function siteToolEntry(
    ticker: ToolTicker,
    id: NavEntryId,
    links: readonly NavLink[],
): NavEntry {
    const tool = siteTool(ticker);
    return {
        descriptionKey: tool.descriptionKey,
        href: sameOriginRoute(tool.href, ''),
        id,
        labelKey: tool.shortTitleKey,
        links,
    };
}

const TOOLS_NAV_ENTRIES: NavMenu['entries'] = [
    siteToolEntry(ToolTicker.PropCalculator, NavEntryId.PropCalculator, [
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
        id: NavEntryId.PropAccounts,
        labelKey: 'accounts.title',
        links: pathLinks(ACCOUNTS_NAV_ITEMS),
    },
    siteToolEntry(
        ToolTicker.Checklist,
        NavEntryId.TradeChecklist,
        pathLinks(TRADE_CHECKLIST_NAV),
    ),
    siteToolEntry(
        ToolTicker.Lifting,
        NavEntryId.Lifting,
        pathLinks(LIFTING_NAV),
    ),
];

export const ACCOUNTING_NAV_ENTRY: NavEntry = {
    descriptionKey: 'accounting.description',
    href: sameOriginRoute(routes.accounting.index, ''),
    id: NavEntryId.Accounting,
    labelKey: ACCOUNTING_TITLE_KEY,
    links: pathLinks(ACCOUNTING_NAV),
};

const PROJECT_ENTRY_IDS: Readonly<Record<FeaturedProjectId, NavEntryId>> = {
    [FeaturedProjectId.IranBook]: NavEntryId.IranBook,
    [FeaturedProjectId.MinoMarkt]: NavEntryId.MinoMarkt,
    [FeaturedProjectId.ProjectAI]: NavEntryId.ProjectAI,
    [FeaturedProjectId.SensorHub]: NavEntryId.SensorHub,
    [FeaturedProjectId.ShiftPilot]: NavEntryId.ShiftPilot,
    [FeaturedProjectId.TradingBot]: NavEntryId.TradingBot,
};

function projectEntry({
    id,
    lineKey,
    titleKey,
    url,
}: FeaturedPortfolioProject): NavEntry {
    return {
        descriptionKey: lineKey,
        href: featuredProjectHref(id),
        id: PROJECT_ENTRY_IDS[id],
        labelKey: titleKey,
        links: [],
        site: url,
    };
}

const portfolioEntries = featuredPortfolioProjects
    .filter(({ id }) => id !== FeaturedProjectId.SensorHub)
    .map((project) => projectEntry(project));

export const NAV_MENUS: readonly NavMenu[] = [
    {
        entries: TOOLS_NAV_ENTRIES,
        id: NavMenuId.Tools,
        labelKey: 'homeSections.tools',
    },
    {
        entries: [
            {
                descriptionKey: 'menu.selectedProjectsDescription',
                href: homeSectionHref(HomeSectionId.Portfolio),
                id: NavEntryId.SelectedProjects,
                labelKey: 'menu.selectedProjects',
                links: [],
            },
            ...portfolioEntries,
        ],
        id: NavMenuId.Portfolio,
        labelKey: 'homeSections.portfolio',
    },
    {
        entries: [
            {
                descriptionKey: 'menu.deviceOverviewDescription',
                href: homeSectionHref(HomeSectionId.SensorHub),
                id: NavEntryId.DeviceOverview,
                labelKey: 'menu.deviceOverview',
                links: [],
            },
            {
                descriptionKey: 'menu.readingsDescription',
                href: homeSectionHref(HomeSectionId.Readings),
                id: NavEntryId.Readings,
                labelKey: 'homeSections.readings',
                links: [],
            },
            {
                descriptionKey: 'menu.recordingsDescription',
                href: homeSectionHref(HomeSectionId.Recordings),
                id: NavEntryId.Recordings,
                labelKey: 'homeSections.recordings',
                links: [],
            },
            {
                descriptionKey: 'projectLines.sensorHub',
                href: featuredProjectHref(FeaturedProjectId.SensorHub),
                id: NavEntryId.SensorHub,
                labelKey: 'menu.aboutProject',
                links: [],
            },
        ],
        id: NavMenuId.SensorHub,
        labelKey: homeSection(HomeSectionId.SensorHub).labelKey,
    },
    {
        entries: [
            {
                descriptionKey: 'menu.aboutMeDescription',
                href: homeSectionHref(HomeSectionId.About),
                id: NavEntryId.AboutMe,
                labelKey: 'menu.aboutMe',
                links: [],
            },
            {
                descriptionKey: 'menu.contactDescription',
                href: sameOriginRoute(routes.contact, ''),
                id: NavEntryId.Contact,
                labelKey: 'menu.contact',
                links: [],
            },
            {
                descriptionKey: 'menu.privacyPolicyDescription',
                href: sameOriginRoute(routes.legal.privacy, ''),
                id: NavEntryId.Privacy,
                labelKey: 'menu.privacyPolicy',
                links: [],
            },
            {
                descriptionKey: 'menu.termsOfUseDescription',
                href: sameOriginRoute(routes.legal.terms, ''),
                id: NavEntryId.Terms,
                labelKey: 'menu.termsOfUse',
                links: [],
            },
        ],
        id: NavMenuId.About,
        labelKey: 'homeSections.about',
    },
];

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
