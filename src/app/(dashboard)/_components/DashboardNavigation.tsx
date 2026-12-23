'use client';

import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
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
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '~/components/ui/sidebar';
import { ROLE } from '~/lib/auth/roles';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

import { DashboardAccountMenu } from './DashboardAccountMenu';
import { DashboardCommandPalette } from './DashboardCommandPalette';
import { DashboardMenuDialog } from './DashboardMenuDialog';
import { type DashboardUser } from './DashboardUser';
import {
    type DashboardGroup,
    DashboardGroupId,
    dashboardGroupsFor,
    type DashboardItem,
} from './navigationItems';

interface SignedInProperties {
    readonly user: Promise<DashboardUser | null>;
}

const EVERYONE_GROUPS = dashboardGroupsFor(ROLE.USER);

export function DashboardNavigation({ user }: SignedInProperties) {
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
                    aria-label="Profile"
                    className="border-none print:hidden"
                    collapsible="icon"
                    role="navigation"
                    variant="inset"
                >
                    <SidebarHeader className="gap-1 p-1">
                        <BlockableLink
                            className="flex h-10 items-center px-2.5 type-dashboard-section text-ink focus-camel group-data-[collapsible=icon]:hidden"
                            href={routes.home}
                        >
                            {SITE_NAME}
                        </BlockableLink>
                        <Button
                            aria-label="Search pages and tools"
                            className="mb-1 h-8.5 w-full justify-start px-3! font-normal text-ink-muted group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0!"
                            onClick={() => setIsPaletteOpen(true)}
                            type="button"
                            variant="outline"
                        >
                            <Search aria-hidden />
                            <span className="group-data-[collapsible=icon]:hidden">
                                Search
                            </span>
                            <Kbd className="ml-auto bg-transparent group-data-[collapsible=icon]:hidden">
                                ⌘ K
                            </Kbd>
                        </Button>
                    </SidebarHeader>
                    <SidebarContent className="scrollbar-none px-1">
                        {EVERYONE_GROUPS.map((group) => (
                            <NavigationGroup group={group} key={group.id} />
                        ))}
                        <Suspense fallback={null}>
                            <StaffGroups user={user} />
                        </Suspense>
                    </SidebarContent>
                    <SidebarFooter className="mx-1 border-t border-line px-0 pt-2 pb-0">
                        <Suspense
                            fallback={<DashboardAccountMenu user={null} />}
                        >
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

function NavigationGroup({ group }: { readonly group: DashboardGroup }) {
    const { state } = useSidebar();
    const [isOpen, setIsOpen] = useState(true);
    return (
        <Collapsible
            className="group/collapsible"
            onOpenChange={setIsOpen}
            open={isOpen || state === 'collapsed'}
        >
            <SidebarGroup className="px-0 py-1.5">
                <SidebarGroupLabel
                    asChild
                    className="h-7.5 rounded-full px-2.5 text-ink-muted group-data-[collapsible=icon]:invisible"
                >
                    <CollapsibleTrigger>
                        {group.label}
                        <ChevronDown
                            aria-hidden
                            className="ml-auto size-3.5! transition-transform group-data-[state=closed]/collapsible:-rotate-90 motion-reduce:transition-none"
                        />
                    </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                    <SidebarMenu className="gap-0">
                        {group.items.map((entry) => (
                            <NavigationItem entry={entry} key={entry.href} />
                        ))}
                    </SidebarMenu>
                </CollapsibleContent>
            </SidebarGroup>
        </Collapsible>
    );
}

function NavigationItem({ entry }: { readonly entry: DashboardItem }) {
    const isActive = usePathname() === entry.href;
    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                asChild
                className="gap-2.5 rounded-full px-2.5 text-ink-nav data-[active=true]:font-semibold"
                isActive={isActive}
                tooltip={entry.label}
            >
                <BlockableLink
                    aria-current={isActive ? 'page' : undefined}
                    href={entry.href}
                >
                    <entry.icon aria-hidden />
                    <span>{entry.label}</span>
                    {entry.isOutside && (
                        <ArrowUpRight
                            aria-hidden
                            className="ml-auto size-3.25! opacity-60 group-data-[collapsible=icon]:hidden"
                        />
                    )}
                </BlockableLink>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}

function SignedInAccountMenu({ user }: SignedInProperties) {
    return <DashboardAccountMenu user={use(user)} />;
}

function StaffGroups({ user }: SignedInProperties) {
    return dashboardGroupsFor(use(user)?.role ?? ROLE.USER)
        .filter((group) => group.id === DashboardGroupId.Admin)
        .map((group) => <NavigationGroup group={group} key={group.id} />);
}
