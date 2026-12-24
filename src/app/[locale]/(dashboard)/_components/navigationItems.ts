import {
    Calculator,
    CalendarDays,
    ChartLine,
    ClipboardList,
    Dumbbell,
    FileText,
    Landmark,
    LayoutDashboard,
    ListChecks,
    type LucideIcon,
    Radio,
    Settings2,
    Trophy,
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
    Pick<DashboardItem, 'isOutside' | 'pages' | 'role'>
>;

const PROP_CALCULATOR_HUB: DashboardPageLink = {
    href: routes.propCalculator.index,
    labelKey: 'calculatorTools.allTools',
};

function item(
    href: AppRoute,
    label: DashboardItemLabel,
    icon: LucideIcon,
    options: DashboardItemOptions = {},
): DashboardItem {
    return {
        href,
        icon,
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
            item(routes.profile.account, 'account', User),
        ],
    },
    {
        id: DashboardGroupId.Trading,
        items: [
            item(routes.propCalculator.index, 'propCalculator', Calculator, {
                pages: (query) => [
                    PROP_CALCULATOR_HUB,
                    ...pagesIn(toolNavItems(query)),
                ],
            }),
            item(routes.propCalculator.accounts.index, 'propAccounts', Wallet, {
                pages: () => pagesIn(ACCOUNTS_NAV_ITEMS),
            }),
            item(routes.tradeChecklist.index, 'tradeChecklist', ListChecks, {
                pages: () => pagesIn(TRADE_CHECKLIST_NAV),
            }),
            item(routes.profile.tradingPlans, 'tradingPlans', ChartLine),
        ],
    },
    {
        id: DashboardGroupId.Lifting,
        items: [
            item(routes.lifting.index, 'liftingTracker', Dumbbell, {
                pages: () => pagesIn(LIFTING_NAV),
            }),
            item(routes.profile.workouts, 'workouts', ClipboardList),
            item(routes.profile.programs, 'programs', CalendarDays),
            item(routes.profile.exercises, 'exercises', Trophy),
            item(routes.lifting.settings, 'liftingSettings', Settings2),
        ],
    },
    {
        id: DashboardGroupId.Admin,
        items: [
            item(routes.accounting.index, 'accounting', Landmark, {
                pages: () => pagesIn(ACCOUNTING_NAV),
                role: ROLE.ROOT,
            }),
            item(routes.profile.users, 'users', Users, { role: ROLE.ADMIN }),
            item(routes.profile.sensorHub, 'sensorHub', Radio, {
                role: ROLE.ADMIN,
            }),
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
    const found = longestMatch(
        DASHBOARD_GROUPS.flatMap((group) => group.items),
        (entry) =>
            pathname === entry.href ||
            (entry.pages('').length > 0 && isBelow(pathname, entry.href)),
    );
    if (found === null) return null;
    return {
        item: found,
        page: longestMatch(
            found.pages(''),
            (page) =>
                pathname === page.href ||
                ((page.href !== found.href || isPrefixMatch(page)) &&
                    isBelow(pathname, page.href)),
        ),
    };
}

function isBelow(pathname: string, href: string): boolean {
    return pathname.startsWith(`${href}/`);
}

function isPrefixMatch(page: DashboardPageLink): boolean {
    return 'match' in page && page.match === SubnavMatch.Prefix;
}

function longestMatch<Entry extends { readonly href: string }>(
    entries: readonly Entry[],
    isMatch: (entry: Entry) => boolean,
): Entry | null {
    return (
        entries
            .filter((entry) => isMatch(entry))
            .toSorted((one, other) => other.href.length - one.href.length)
            .at(0) ?? null
    );
}
