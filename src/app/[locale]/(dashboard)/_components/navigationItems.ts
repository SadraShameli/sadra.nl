import {
    BookOpen,
    CalendarDays,
    ChartLine,
    Dumbbell,
    FileText,
    LayoutDashboard,
    ListChecks,
    type LucideIcon,
    Radio,
    Receipt,
    Settings2,
    Trophy,
    User,
    Users,
    Wallet,
} from 'lucide-react';

import { isAdminOrAbove, isRoot, type Role, ROLE } from '~/lib/auth/roles';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { type MessageKey, type Translator } from '~/lib/i18n/Translator';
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
    readonly role: Role;
}

type DashboardItemLabel = MessageKey<'profile.navigation.items'>;

function item(
    href: AppRoute,
    label: DashboardItemLabel,
    icon: LucideIcon,
    role: Role = ROLE.USER,
): DashboardItem {
    const isOutside =
        href !== routes.profile.index &&
        !href.startsWith(`${routes.profile.index}/`);
    return { href, icon, isOutside, label, role };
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
            item(routes.profile.tradingPlans, 'tradingPlans', ChartLine),
            item(routes.tradeChecklist.index, 'tradeChecklist', ListChecks),
            item(routes.tradeChecklist.journal, 'journal', BookOpen),
            item(routes.propCalculator.accounts.index, 'propAccounts', Wallet),
        ],
    },
    {
        id: DashboardGroupId.Lifting,
        items: [
            item(routes.profile.workouts, 'workouts', Dumbbell),
            item(routes.profile.programs, 'programs', CalendarDays),
            item(routes.profile.exercises, 'exercises', Trophy),
            item(routes.lifting.settings, 'liftingSettings', Settings2),
        ],
    },
    {
        id: DashboardGroupId.Admin,
        items: [
            item(routes.profile.users, 'users', Users, ROLE.ADMIN),
            item(routes.profile.sensorHub, 'sensorHub', Radio, ROLE.ADMIN),
            item(routes.accounting.index, 'accounting', Receipt, ROLE.ROOT),
            item(routes.resume.index, 'resumes', FileText, ROLE.ROOT),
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

export function dashboardPageLabel(
    t: Translator<'profile'>,
    pathname: string,
): string {
    const match = DASHBOARD_GROUPS.flatMap((group) => group.items).find(
        (entry) => entry.href === pathname,
    );
    return t(
        match === undefined
            ? 'shell.profile'
            : `navigation.items.${match.label}`,
    );
}
