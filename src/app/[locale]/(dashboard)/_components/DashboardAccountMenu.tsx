'use client';

import { ChevronsUpDown, LogIn, LogOut, Moon, Sun, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { type ReactNode } from 'react';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { SidebarMenuButton } from '~/components/ui/sidebar';
import { SkeletonText } from '~/components/ui/skeleton';
import { accountLabel } from '~/lib/auth/accountName';
import { useSignOut } from '~/lib/auth/useSignOut';
import { routes } from '~/lib/site/routes';
import { oppositeColorMode, parseColorMode } from '~/lib/theme';
import { cn } from '~/lib/utilities';

import { type DashboardUser } from './DashboardUser';

const ACCOUNT_ROW_CLASS =
    'h-auto gap-2.5 rounded-md p-2 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:p-0!';

export function DashboardAccountMenu({
    user,
}: {
    readonly user: DashboardUser | null;
}) {
    const t = useTranslations('profile.shell');
    const { isPending, label: signOutLabel, signOut } = useSignOut();
    const { resolvedTheme, setTheme } = useTheme();
    const accountText = useTranslations('navigation.account');
    if (user === null) {
        return (
            <SidebarMenuButton
                asChild
                className="h-12.5"
                tooltip={accountText('logIn')}
            >
                <BlockableLink href={routes.auth.login}>
                    <LogIn aria-hidden />
                    <span>{accountText('logIn')}</span>
                </BlockableLink>
            </SidebarMenuButton>
        );
    }
    const name = accountLabel(user);
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                    aria-label={t('accountMenu', { name })}
                    className={ACCOUNT_ROW_CLASS}
                >
                    <AccountRow
                        email={user.email}
                        initial={name.charAt(0).toUpperCase()}
                        name={name}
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
                        {t('account')}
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
                    <span className="dark:hidden">{t('switchToNight')}</span>
                    <span className="hidden dark:inline">
                        {t('switchToDay')}
                    </span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled={isPending} onSelect={signOut}>
                    <LogOut aria-hidden />
                    {signOutLabel}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function DashboardAccountMenuSkeleton() {
    return (
        <SidebarMenuButton
            aria-busy="true"
            asChild
            className={cn(ACCOUNT_ROW_CLASS, 'pointer-events-none')}
        >
            <div>
                <AccountRow
                    email={<SkeletonText className="w-32" />}
                    initial={null}
                    name={<SkeletonText className="w-24" />}
                />
            </div>
        </SidebarMenuButton>
    );
}

function AccountRow({
    email,
    initial,
    name,
}: {
    readonly email: ReactNode;
    readonly initial: null | string;
    readonly name: ReactNode;
}) {
    return (
        <>
            <Avatar className="size-8 shrink-0">
                <AvatarFallback
                    className={cn(
                        'font-serif text-base',
                        initial === null ? 'bg-ink/10' : 'selected-pill',
                    )}
                >
                    {initial}
                </AvatarFallback>
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
                <span className="truncate type-dashboard-detail leading-4.5 font-semibold text-ink">
                    {name}
                </span>
                <span className="truncate text-xs text-ink-muted">{email}</span>
            </span>
            <ChevronsUpDown
                aria-hidden
                className="text-ink-muted group-data-[collapsible=icon]:hidden"
            />
        </>
    );
}
