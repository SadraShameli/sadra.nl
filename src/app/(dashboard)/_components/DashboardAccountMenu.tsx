'use client';

import { ChevronsUpDown, LogOut, Moon, Sun, User } from 'lucide-react';
import { useTheme } from 'next-themes';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { SidebarMenuButton } from '~/components/ui/sidebar';
import { Skeleton } from '~/components/ui/skeleton';
import { accountLabel } from '~/lib/auth/accountName';
import { routes } from '~/lib/site/routes';
import { oppositeColorMode, parseColorMode } from '~/lib/theme';

import { type DashboardUser } from './DashboardUser';
import { useSignOut } from './useSignOut';

export function DashboardAccountMenu({
    user,
}: {
    readonly user: DashboardUser | null;
}) {
    const { isPending, signOut } = useSignOut();
    const { resolvedTheme, setTheme } = useTheme();
    if (user === null) {
        return (
            <div aria-busy="true" className="flex items-center gap-2.5 p-2">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5 group-data-[collapsible=icon]:hidden">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3 w-32" />
                </div>
            </div>
        );
    }
    const name = accountLabel(user);
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                    aria-label={`Account menu for ${name}`}
                    className="h-auto gap-2.5 rounded-2xl p-2 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:p-0!"
                >
                    <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="selected-pill font-serif text-base">
                            {name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <span className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
                        <span className="truncate type-dashboard-detail leading-4.5 font-semibold text-ink">
                            {name}
                        </span>
                        <span className="truncate text-xs text-ink-muted">
                            {user.email}
                        </span>
                    </span>
                    <ChevronsUpDown
                        aria-hidden
                        className="text-ink-muted group-data-[collapsible=icon]:hidden"
                    />
                </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                className="w-(--radix-dropdown-menu-trigger-width) min-w-52"
                side="top"
            >
                <DropdownMenuItem asChild>
                    <BlockableLink href={routes.profile.account}>
                        <User aria-hidden />
                        Account
                    </BlockableLink>
                </DropdownMenuItem>
                <DropdownMenuItem
                    onSelect={() =>
                        setTheme(
                            oppositeColorMode(parseColorMode(resolvedTheme)),
                        )
                    }
                >
                    <Sun aria-hidden className="hidden dark:block" />
                    <Moon aria-hidden className="dark:hidden" />
                    <span className="dark:hidden">Switch to Night</span>
                    <span className="hidden dark:inline">Switch to Day</span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled={isPending} onSelect={signOut}>
                    <LogOut aria-hidden />
                    {isPending ? 'Signing out…' : 'Sign out'}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
