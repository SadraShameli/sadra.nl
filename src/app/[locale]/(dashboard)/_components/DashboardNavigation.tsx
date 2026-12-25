'use client';

import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense, use, useRef, useState } from 'react';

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
import {
    MORE_BELOW_CLASS,
    useHasMoreBelow,
} from '~/components/useHasMoreBelow';
import { type Role, ROLE } from '~/lib/auth/roles';
import { usePathname } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';
import { cn } from '~/lib/utilities';

import {
    DashboardAccountMenu,
    DashboardAccountMenuSkeleton,
} from './DashboardAccountMenu';
import { DashboardCommandPalette } from './DashboardCommandPalette';
import { FOLDED_BEFORE_START_CLASS } from './DashboardFrame';
import { DashboardMenuDialog } from './DashboardMenuDialog';
import {
    DashboardToolPages,
    NAVIGATION_TEXT_CLASS,
} from './DashboardToolPages';
import { type DashboardUser } from './DashboardUser';
import { FoldedTool } from './FoldedTool';
import {
    type DashboardGroup,
    DashboardGroupId,
    dashboardGroupsFor,
    type DashboardItem,
    type DashboardLocation,
    dashboardLocation,
} from './navigationItems';
import { DashboardUserContext, VisitorLock } from './VisitorLock';

interface SignedInProperties {
    readonly user: Promise<DashboardUser | null>;
}

const EVERYONE_GROUPS = sidebarGroupsFor(ROLE.USER);

export function DashboardNavigation({ user }: SignedInProperties) {
    const t = useTranslations('profile');
    const { isMobile } = useSidebar();
    const [isPaletteOpen, setIsPaletteOpen] = useState(false);
    const list = useRef<HTMLDivElement>(null);
    const hasMoreBelow = useHasMoreBelow(list, !isMobile);
    return (
        <DashboardUserContext value={user}>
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
                            className={cn(
                                'flex h-10 items-center rounded-md px-2 type-dashboard-section text-ink group-data-[collapsible=icon]:hidden',
                                FOLDED_BEFORE_START_CLASS,
                            )}
                            href={routes.home}
                        >
                            {SITE_NAME}
                        </BlockableLink>
                        <Button
                            aria-label={t('search.placeholder')}
                            className="mb-1 h-8.5 w-full justify-start px-3! font-normal text-ink-muted group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0! max-[1200px]:in-data-[starting=true]:justify-center max-[1200px]:in-data-[starting=true]:px-0!"
                            onClick={() => setIsPaletteOpen(true)}
                            type="button"
                            variant="outline"
                        >
                            <Search aria-hidden />
                            <span
                                className={cn(
                                    'group-data-[collapsible=icon]:hidden',
                                    FOLDED_BEFORE_START_CLASS,
                                )}
                            >
                                {t('search.title')}
                            </span>
                            <Kbd
                                className={cn(
                                    'ml-auto bg-transparent group-data-[collapsible=icon]:hidden',
                                    FOLDED_BEFORE_START_CLASS,
                                )}
                            >
                                ⌘ K
                            </Kbd>
                        </Button>
                    </SidebarHeader>
                    <SidebarContent
                        className={cn(
                            'scrollbar-none px-2 pb-1 group-data-[collapsible=icon]:overflow-auto',
                            hasMoreBelow && MORE_BELOW_CLASS,
                        )}
                        ref={list}
                    >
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
        </DashboardUserContext>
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
    const known = use(user);
    const groups = dashboardGroupsFor(known?.role ?? ROLE.USER);
    return (
        <>
            <DashboardCommandPalette
                groups={groups}
                isOpen={isPaletteOpen}
                onOpenChange={onPaletteOpenChange}
            />
            <DashboardMenuDialog
                groups={groups}
                isVisitor={known === null}
                onSearch={() => onPaletteOpenChange(true)}
            />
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
                    className={cn(
                        'h-7.5 pr-1.75 pl-2 text-ink-muted transition-colors group-data-[collapsible=icon]:invisible group-data-[collapsible=icon]:-mt-7.5 hover:text-ink',
                        FOLDED_BEFORE_START_CLASS,
                    )}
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
            className={cn('gap-2.5 px-2', NAVIGATION_TEXT_CLASS)}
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
                <VisitorLock href={entry.href} />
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
    if (state === 'collapsed')
        return (
            <FoldedTool activePage={activePage} entry={entry} isHere={isHere} />
        );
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
                    isActive={isHere && activePage === null}
                    onClick={() => setChoice(null)}
                />
                <CollapsibleTrigger asChild>
                    <SidebarMenuAction
                        aria-label={t('shell.pagesOf', {
                            tool: t(`navigation.items.${entry.label}`),
                        })}
                        className={cn(
                            'text-ink-muted',
                            FOLDED_BEFORE_START_CLASS,
                        )}
                    >
                        <ChevronRight
                            aria-hidden
                            className="size-3.5! transition-transform group-data-[state=open]/tool:rotate-90 motion-reduce:transition-none"
                        />
                    </SidebarMenuAction>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <DashboardToolPages
                        activeHref={activePage}
                        className={FOLDED_BEFORE_START_CLASS}
                        tool={entry}
                    />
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
