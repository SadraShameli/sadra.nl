'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
    Dumbbell,
    LineChart,
    LogOut,
    type LucideIcon,
    Radio,
    User,
    Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Button } from '~/components/ui/button';
import { Separator } from '~/components/ui/separator';
import { authClient } from '~/lib/auth/client';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link } from '~/lib/i18n/navigation';
import { profileTabUrl, routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import type { ProfileTabValue } from './profileTabs';

type NavItem = {
    href: AppRoute;
    icon: LucideIcon;
    tab: ProfileTabValue;
};

const ACCOUNT_ITEM: NavItem = {
    href: profileTabUrl('account'),
    icon: User,
    tab: 'account',
};
const USERS_ITEM: NavItem = {
    href: profileTabUrl('users'),
    icon: Users,
    tab: 'users',
};
const SENSOR_HUB_ITEM: NavItem = {
    href: profileTabUrl('sensor-hub'),
    icon: Radio,
    tab: 'sensor-hub',
};
const TRADING_PLAN_ITEM: NavItem = {
    href: profileTabUrl('trading'),
    icon: LineChart,
    tab: 'trading',
};
const LIFTING_ITEM: NavItem = {
    href: profileTabUrl('lifting'),
    icon: Dumbbell,
    tab: 'lifting',
};

interface ProfileNavProperties {
    activeTab: ProfileTabValue;
    email: string;
    isAdmin: boolean;
    name: null | string;
}

export function ProfileNav({
    activeTab,
    email,
    isAdmin,
    name,
}: ProfileNavProperties) {
    const t = useTranslations('profile.page');
    const queryClient = useQueryClient();
    const [pending, startTransition] = useTransition();
    const items: NavItem[] = [
        ACCOUNT_ITEM,
        ...(isAdmin ? [USERS_ITEM, SENSOR_HUB_ITEM] : []),
        TRADING_PLAN_ITEM,
        LIFTING_ITEM,
    ];
    const initial = ((name ?? email)[0] ?? '?').toUpperCase();

    return (
        <div className="flex flex-col gap-5 px-4 md:px-2">
            <div className="flex flex-col items-start gap-4 px-3 pt-2">
                <Avatar className="size-14">
                    <AvatarFallback className="selected-pill font-serif text-2xl">
                        {initial}
                    </AvatarFallback>
                </Avatar>
                <div className="flex w-full min-w-0 flex-col gap-1">
                    <p className="m-0 truncate type-display-item text-ink">
                        {name ?? t('unnamed')}
                    </p>
                    <p className="m-0 truncate text-sm text-ink-muted">
                        {email}
                    </p>
                </div>
            </div>

            <Separator />

            <nav className="flex flex-col gap-1">
                {items.map((item) => {
                    const isActive = activeTab === item.tab;
                    return (
                        <Button
                            asChild
                            className={cn(
                                'w-full justify-start gap-2.5 px-3!',
                                isActive && 'bg-surface-high text-ink',
                            )}
                            key={item.href}
                            variant="capsule"
                        >
                            <Link
                                aria-current={isActive ? 'page' : undefined}
                                href={item.href}
                            >
                                <item.icon className="size-4 shrink-0" />
                                <span className="whitespace-nowrap">
                                    {t(`tabs.${item.tab}`)}
                                </span>
                            </Link>
                        </Button>
                    );
                })}
            </nav>

            <Separator />

            <div>
                <Button
                    className="w-full justify-start gap-2.5 px-3!"
                    disabled={pending}
                    onClick={() =>
                        startTransition(async () => {
                            const result = await authClient.signOut();
                            if (result.error || !result.data.success) {
                                toast.error(t('signOutFailed'));
                                return;
                            }
                            queryClient.clear();
                            window.location.assign(routes.home);
                        })
                    }
                    variant="capsule"
                >
                    <LogOut className="size-4 shrink-0" />
                    <span>{t(pending ? 'signingOut' : 'signOut')}</span>
                </Button>
            </div>
        </div>
    );
}
