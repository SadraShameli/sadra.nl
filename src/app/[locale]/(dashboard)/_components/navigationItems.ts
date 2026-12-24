import {
    Calculator,
    Dumbbell,
    FileText,
    Landmark,
    LayoutDashboard,
    ListChecks,
    type LucideIcon,
    Radio,
    User,
    Users,
    Wallet,
} from 'lucide-react';

import {
    type RouteSubnavItem,
    SubnavMatch,
    type SubnavPage,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { ACCOUNTING_NAV } from '~/app/[locale]/(dashboard)/accounting/_components/AccountingSection';
import { LIFTING_NAV } from '~/app/[locale]/(dashboard)/lifting/_components/liftingNav';
import { toolNavItems } from '~/app/[locale]/(dashboard)/prop-calculator/_components/toolNavItems';
import { ACCOUNTS_NAV_ITEMS } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountsNavItems';
import { TRADE_CHECKLIST_NAV } from '~/app/[locale]/(dashboard)/trade-checklist/_components/tradeChecklistNav';
import { isAdminOrAbove, isRoot, type Role, ROLE } from '~/lib/auth/roles';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { type MessageKey } from '~/lib/i18n/Translator';
import { routes } from '~/lib/site/routes';

export enum DashboardGroupId {
    Admin = 'admin',
    Lifting = 'lifting',
    Trading = 'trading',
    Workspace = 'workspace',
}

export interface DashboardGroup {
    readonly id: DashboardGroupId;
    readonly items: readonly DashboardItem[];
}

export interface DashboardItem {
    readonly href: AppRoute;
    readonly icon: LucideIcon;
    readonly isInAccountMenu: boolean;
    readonly isOutside: boolean;
    readonly label: DashboardItemLabel;
    readonly pages: (calculatorQuery: string) => readonly DashboardPageLink[];
    readonly role: Role;
}

export interface DashboardLocation {
    readonly item: DashboardItem;
    readonly page: DashboardPageLink | null;
}

export type DashboardPageLink = RouteSubnavItem | SubnavPage;

type DashboardItemLabel = MessageKey<'profile.navigation.items'>;

type DashboardItemOptions = Partial<
    Pick<DashboardItem, 'isInAccountMenu' | 'isOutside' | 'pages' | 'role'>
>;

const PROP_CALCULATOR_HUB: DashboardPageLink = {
    href: routes.propCalculator.index,
    labelKey: 'calculatorTools.allTools',
};

const TRADING_PLANS: DashboardPageLink = {
    href: routes.profile.tradingPlans,
    labelKey: 'tradeChecklist.tradingPlans',
};

const LIFTING_MANAGERS: readonly DashboardPageLink[] = [
    { href: routes.profile.workouts, labelKey: 'lifting.manageWorkouts' },
    { href: routes.profile.programs, labelKey: 'lifting.managePrograms' },
    { href: routes.profile.exercises, labelKey: 'lifting.manageExercises' },
    { href: routes.lifting.settings, labelKey: 'lifting.settings' },
];

function item(
    href: AppRoute,
    label: DashboardItemLabel,
    icon: LucideIcon,
    options: DashboardItemOptions = {},
): DashboardItem {
    return {
        href,
        icon,
        isInAccountMenu: false,
        isOutside: false,
        label,
        pages: noPages,
        role: ROLE.USER,
        ...options,
    };
}

function noPages(): readonly DashboardPageLink[] {
    return [];
}

function pagesIn(
    items: readonly RouteSubnavItem[],
): readonly DashboardPageLink[] {
    return items.flatMap(
        (entry): readonly DashboardPageLink[] => entry.pages ?? [entry],
    );
}

const DASHBOARD_GROUPS: readonly DashboardGroup[] = [
    {
        id: DashboardGroupId.Workspace,
        items: [
            item(routes.profile.index, 'overview', LayoutDashboard),
            item(routes.profile.account, 'account', User, {
                isInAccountMenu: true,
            }),
        ],
    },
    {
        id: DashboardGroupId.Trading,
        items: [
            item(routes.tradeChecklist.index, 'tradeChecklist', ListChecks, {
                pages: () => [...pagesIn(TRADE_CHECKLIST_NAV), TRADING_PLANS],
            }),
            item(routes.propCalculator.accounts.index, 'propAccounts', Wallet, {
                pages: () => pagesIn(ACCOUNTS_NAV_ITEMS),
            }),
            item(routes.propCalculator.index, 'propCalculator', Calculator, {
                pages: (query) => [
                    PROP_CALCULATOR_HUB,
                    ...pagesIn(toolNavItems(query)),
                ],
            }),
        ],
    },
    {
        id: DashboardGroupId.Lifting,
        items: [
            item(routes.lifting.index, 'liftingTracker', Dumbbell, {
                pages: () => [...pagesIn(LIFTING_NAV), ...LIFTING_MANAGERS],
            }),
        ],
    },
    {
        id: DashboardGroupId.Admin,
        items: [
            item(routes.accounting.index, 'accounting', Landmark, {
                pages: () => pagesIn(ACCOUNTING_NAV),
                role: ROLE.ROOT,
            }),
            item(routes.profile.sensorHub, 'sensorHub', Radio, {
                role: ROLE.ADMIN,
            }),
            item(routes.profile.users, 'users', Users, { role: ROLE.ADMIN }),
            item(routes.resume.index, 'resumes', FileText, {
                isOutside: true,
                role: ROLE.ROOT,
            }),
        ],
    },
];

const MAY_SEE: Readonly<Record<Role, (role: Role) => boolean>> = {
    [ROLE.ADMIN]: isAdminOrAbove,
    [ROLE.ROOT]: isRoot,
    [ROLE.USER]: () => true,
};

export function dashboardGroupsFor(role: Role): readonly DashboardGroup[] {
    return DASHBOARD_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((entry) => MAY_SEE[entry.role](role)),
    })).filter((group) => group.items.length > 0);
}

export function dashboardLocation(pathname: string): DashboardLocation | null {
    return (
        DASHBOARD_GROUPS.flatMap((group) => group.items)
            .flatMap((entry) => locationsAt(pathname, entry))
            .toSorted((one, other) => hrefOf(other).length - hrefOf(one).length)
            .at(0) ?? null
    );
}

function hrefOf({ item: entry, page }: DashboardLocation): string {
    return page?.href ?? entry.href;
}

function isBelow(pathname: string, href: string): boolean {
    return pathname.startsWith(`${href}/`);
}

function isPrefixMatch(page: DashboardPageLink): boolean {
    return 'match' in page && page.match === SubnavMatch.Prefix;
}

function locationsAt(
    pathname: string,
    entry: DashboardItem,
): readonly DashboardLocation[] {
    const pages = entry.pages('');
    const isHere =
        pathname === entry.href ||
        (pages.length > 0 && isBelow(pathname, entry.href));
    return [
        ...pages
            .filter(
                (page) =>
                    pathname === page.href ||
                    ((page.href !== entry.href || isPrefixMatch(page)) &&
                        isBelow(pathname, page.href)),
            )
            .map((page) => ({ item: entry, page })),
        ...(isHere ? [{ item: entry, page: null }] : []),
    ];
}
