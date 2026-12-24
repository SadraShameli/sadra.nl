'use client';

import { ArrowUpRight, ChevronRight, LogOut } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '~/components/ui/dialog';
import { useSidebar } from '~/components/ui/sidebar';
import { cn } from '~/lib/utilities';

import { type DashboardGroup } from './navigationItems';
import { useSignOut } from './useSignOut';

const ROW_CLASS =
    'flex h-11 w-full items-center gap-2.5 border-t border-line-faint text-ink first:border-t-0 aria-[current=page]:font-semibold focus-camel';

export function DashboardMenuDialog({
    groups,
}: {
    readonly groups: readonly DashboardGroup[];
}) {
    const { openMobile, setOpenMobile } = useSidebar();
    const { isPending, signOut } = useSignOut();
    const pathname = usePathname();
    return (
        <Dialog onOpenChange={setOpenMobile} open={openMobile}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] gap-2 overflow-y-auto px-5 pt-5 pb-3 sm:max-w-[min(32rem,calc(100%-2rem))]">
                <DialogTitle className="type-dashboard-section">
                    Menu
                </DialogTitle>
                <DialogDescription className="sr-only">
                    Every page of your profile and the tools beside it.
                </DialogDescription>
                <nav aria-label="Profile" className="text-sm">
                    {groups
                        .flatMap((group) => group.items)
                        .map((entry) => {
                            const End = entry.isOutside
                                ? ArrowUpRight
                                : ChevronRight;
                            return (
                                <BlockableLink
                                    aria-current={
                                        pathname === entry.href
                                            ? 'page'
                                            : undefined
                                    }
                                    className={ROW_CLASS}
                                    href={entry.href}
                                    key={entry.href}
                                    onClick={() => setOpenMobile(false)}
                                >
                                    <entry.icon
                                        aria-hidden
                                        className="size-4 text-ink-muted"
                                    />
                                    {entry.label}
                                    <End
                                        aria-hidden
                                        className="ml-auto size-3.75 text-ink-muted"
                                    />
                                </BlockableLink>
                            );
                        })}
                    <Button
                        className={cn(
                            ROW_CLASS,
                            'justify-start rounded-none px-0! font-normal hover:bg-transparent',
                        )}
                        disabled={isPending}
                        onClick={signOut}
                        type="button"
                        variant="ghost"
                    >
                        <LogOut aria-hidden className="size-4 text-ink-muted" />
                        {isPending ? 'Signing out…' : 'Sign out'}
                    </Button>
                </nav>
            </DialogContent>
        </Dialog>
    );
}
