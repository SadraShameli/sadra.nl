'use client';

import { ArrowUpRight, ChevronDown, ChevronRight, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense, use, useState } from 'react';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import { Kbd } from '~/components/ui/kbd';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '~/components/ui/sidebar';
import { type Role, ROLE } from '~/lib/auth/roles';
import { usePathname } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

import {
    DashboardAccountMenu,
    DashboardAccountMenuSkeleton,
} from './DashboardAccountMenu';
import { DashboardCommandPalette } from './DashboardCommandPalette';
import { DashboardMenuDialog } from './DashboardMenuDialog';
import { DashboardToolPages } from './DashboardToolPages';
import { type DashboardUser } from './DashboardUser';
import {
    type DashboardGroup,
    DashboardGroupId,
    dashboardGroupsFor,
    type DashboardItem,
    type DashboardLocation,
    dashboardLocation,
} from './navigationItems';

interface SignedInProperties {
    readonly user: Promise<DashboardUser | null>;
}

const EVERYONE_GROUPS = sidebarGroupsFor(ROLE.USER);

export function DashboardNavigation({ user }: SignedInProperties) {
    const t = useTranslations('profile');
    const { isMobile } = useSidebar();
    const [isPaletteOpen, setIsPaletteOpen] = useState(false);
    return (
        <>
            <Suspense fallback={null}>
                <NavigationDialogs
                    isPaletteOpen={isPaletteOpen}
                    onPaletteOpenChange={setIsPaletteOpen}
                    user={user}
                />
            </Suspense>
            {!isMobile && (
                <Sidebar
                    aria-label={t('shell.profile')}
                    className="border-line print:hidden"
                    collapsible="icon"
                    role="navigation"
                    variant="sidebar"
                >
                    <SidebarHeader className="gap-1">
                        <BlockableLink
                            className="flex h-10 items-center px-2.5 type-dashboard-section text-ink focus-camel group-data-[collapsible=icon]:hidden"
                            href={routes.home}
                        >
                            {SITE_NAME}
                        </BlockableLink>
                        <Button
                            aria-label={t('search.placeholder')}
                            className="mb-1 h-8.5 w-full justify-start px-3! font-normal text-ink-muted group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0!"
                            onClick={() => setIsPaletteOpen(true)}
                            type="button"
                            variant="outline"
                        >
                            <Search aria-hidden />
                            <span className="group-data-[collapsible=icon]:hidden">
                                {t('search.title')}
                            </span>
                            <Kbd className="ml-auto bg-transparent group-data-[collapsible=icon]:hidden">
                                ⌘ K
                            </Kbd>
                        </Button>
                    </SidebarHeader>
                    <SidebarContent className="scrollbar-none px-2">
                        <Suspense
                            fallback={<NavigationGroups location={null} />}
                        >
                            <NavigationGroupsAtPath />
                        </Suspense>
                        <Suspense fallback={null}>
                            <StaffGroups user={user} />
                        </Suspense>
                    </SidebarContent>
                    <SidebarFooter className="border-t border-line">
                        <Suspense fallback={<DashboardAccountMenuSkeleton />}>
                            <SignedInAccountMenu user={user} />
                        </Suspense>
                    </SidebarFooter>
                </Sidebar>
            )}
        </>
    );
}

function NavigationDialogs({
    isPaletteOpen,
    onPaletteOpenChange,
    user,
}: SignedInProperties & {
    readonly isPaletteOpen: boolean;
    readonly onPaletteOpenChange: (isOpen: boolean) => void;
}) {
    const groups = dashboardGroupsFor(use(user)?.role ?? ROLE.USER);
    return (
        <>
            <DashboardCommandPalette
                groups={groups}
                isOpen={isPaletteOpen}
                onOpenChange={onPaletteOpenChange}
            />
            <DashboardMenuDialog groups={groups} />
        </>
    );
}

function NavigationGroup({
    group,
    location,
}: {
    readonly group: DashboardGroup;
    readonly location: DashboardLocation | null;
}) {
    const t = useTranslations('profile.navigation.groups');
    const { state } = useSidebar();
    const [isOpen, setIsOpen] = useState(true);
    const items = (
        <SidebarMenu className="gap-0">
            {group.items.map((entry) => (
                <NavigationItem
                    entry={entry}
                    key={entry.href}
                    location={location}
                />
            ))}
        </SidebarMenu>
    );
    if (group.id === DashboardGroupId.Workspace)
        return <SidebarGroup className="px-0 py-1.5">{items}</SidebarGroup>;
    return (
        <Collapsible
            className="group/collapsible"
            onOpenChange={setIsOpen}
            open={isOpen || state === 'collapsed'}
        >
            <SidebarGroup className="px-0 py-1.5">
                <SidebarGroupLabel
                    asChild
                    className="h-7.5 px-2.5 text-ink-muted group-data-[collapsible=icon]:invisible"
                >
                    <CollapsibleTrigger>
                        {t(group.id)}
                        <ChevronDown
                            aria-hidden
                            className="ml-auto size-3.5! transition-transform group-data-[state=closed]/collapsible:-rotate-90 motion-reduce:transition-none"
                        />
                    </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>{items}</CollapsibleContent>
            </SidebarGroup>
        </Collapsible>
    );
}

function NavigationGroups({
    location,
}: {
    readonly location: DashboardLocation | null;
}) {
    return EVERYONE_GROUPS.map((group) => (
        <NavigationGroup group={group} key={group.id} location={location} />
    ));
}

function NavigationGroupsAtPath() {
    return <NavigationGroups location={dashboardLocation(usePathname())} />;
}

function NavigationItem({
    entry,
    location,
}: {
    readonly entry: DashboardItem;
    readonly location: DashboardLocation | null;
}) {
    const isHere = location?.item.href === entry.href;
    return entry.pages('').length === 0 ? (
        <SidebarMenuItem>
            <NavigationItemLink entry={entry} isActive={isHere} />
        </SidebarMenuItem>
    ) : (
        <NavigationTool
            activePage={isHere ? (location.page?.href ?? null) : null}
            entry={entry}
            isHere={isHere}
        />
    );
}

function NavigationItemLink({
    entry,
    isActive,
    onClick,
}: {
    readonly entry: DashboardItem;
    readonly isActive: boolean;
    readonly onClick?: () => void;
}) {
    const label = useTranslations('profile.navigation.items')(entry.label);
    return (
        <SidebarMenuButton
            asChild
            className="gap-2.5 px-2.5 text-ink-nav data-[active=true]:font-medium"
            isActive={isActive}
            tooltip={label}
        >
            <BlockableLink
                aria-current={isActive ? 'page' : undefined}
                href={entry.href}
                onClick={onClick}
            >
                <entry.icon aria-hidden />
                <span>{label}</span>
                {entry.isOutside && (
                    <ArrowUpRight
                        aria-hidden
                        className="ml-auto size-3.25! opacity-60 group-data-[collapsible=icon]:hidden"
                    />
                )}
            </BlockableLink>
        </SidebarMenuButton>
    );
}

function NavigationTool({
    activePage,
    entry,
    isHere,
}: {
    readonly activePage: null | string;
    readonly entry: DashboardItem;
    readonly isHere: boolean;
}) {
    const t = useTranslations('profile');
    const { state } = useSidebar();
    const [choice, setChoice] = useState<boolean | null>(null);
    return (
        <Collapsible
            asChild
            className="group/tool"
            onOpenChange={setChoice}
            open={choice ?? isHere}
        >
            <SidebarMenuItem>
                <NavigationItemLink
                    entry={entry}
                    isActive={
                        isHere && (activePage === null || state === 'collapsed')
                    }
                    onClick={() => setChoice(null)}
                />
                <CollapsibleTrigger asChild>
                    <SidebarMenuAction
                        aria-label={t('shell.pagesOf', {
                            tool: t(`navigation.items.${entry.label}`),
                        })}
                        className="text-ink-muted"
                    >
                        <ChevronRight
                            aria-hidden
                            className="size-3.5! transition-transform group-data-[state=open]/tool:rotate-90 motion-reduce:transition-none"
                        />
                    </SidebarMenuAction>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <DashboardToolPages activeHref={activePage} tool={entry} />
                </CollapsibleContent>
            </SidebarMenuItem>
        </Collapsible>
    );
}

function sidebarGroupsFor(role: Role): readonly DashboardGroup[] {
    return dashboardGroupsFor(role).map((group) => ({
        ...group,
        items: group.items.filter((entry) => !entry.isInAccountMenu),
    }));
}

function SignedInAccountMenu({ user }: SignedInProperties) {
    return <DashboardAccountMenu user={use(user)} />;
}

function StaffGroups({ user }: SignedInProperties) {
    const location = dashboardLocation(usePathname());
    return dashboardGroupsFor(use(user)?.role ?? ROLE.USER)
        .filter((group) => group.id === DashboardGroupId.Admin)
        .map((group) => (
            <NavigationGroup group={group} key={group.id} location={location} />
        ));
}
