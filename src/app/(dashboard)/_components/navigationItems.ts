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
import { type Route } from 'next';

import { isAdminOrAbove, isRoot, type Role, ROLE } from '~/lib/auth/roles';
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
    readonly label: string;
}

export interface DashboardItem {
    readonly href: Route;
    readonly icon: LucideIcon;
    readonly isOutside: boolean;
    readonly label: string;
    readonly role: Role;
}

function item(
    href: Route,
    label: string,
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
            item(routes.profile.index, 'Overview', LayoutDashboard),
            item(routes.profile.account, 'Account', User),
        ],
        label: 'Workspace',
    },
    {
        id: DashboardGroupId.Trading,
        items: [
            item(routes.profile.tradingPlans, 'Trading plans', ChartLine),
            item(routes.tradeChecklist.index, 'Trade checklist', ListChecks),
            item(routes.tradeChecklist.journal, 'Journal', BookOpen),
            item(routes.propCalculator.accounts.index, 'Prop accounts', Wallet),
        ],
        label: 'Trading',
    },
    {
        id: DashboardGroupId.Lifting,
        items: [
            item(routes.profile.workouts, 'Workouts', Dumbbell),
            item(routes.profile.programs, 'Programs', CalendarDays),
            item(routes.profile.exercises, 'Exercises', Trophy),
            item(routes.lifting.settings, 'Lifting settings', Settings2),
        ],
        label: 'Lifting',
    },
    {
        id: DashboardGroupId.Admin,
        items: [
            item(routes.profile.users, 'Users', Users, ROLE.ADMIN),
            item(routes.profile.sensorHub, 'Sensor Hub', Radio, ROLE.ADMIN),
            item(routes.accounting.index, 'Accounting', Receipt, ROLE.ROOT),
            item(routes.resume.index, 'Resumes', FileText, ROLE.ROOT),
        ],
        label: 'Admin',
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

export function dashboardPageLabel(pathname: string): string {
    const match = DASHBOARD_GROUPS.flatMap((group) => group.items).find(
        (entry) => entry.href === pathname,
    );
    return match?.label ?? 'Profile';
}
