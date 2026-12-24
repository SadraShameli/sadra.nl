'use client';

import { ArrowUpRight, ChevronRight, LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '~/components/ui/dialog';
import { useSidebar } from '~/components/ui/sidebar';
import { useSignOut } from '~/lib/auth/useSignOut';
import { usePathname } from '~/lib/i18n/navigation';
import { cn } from '~/lib/utilities';

import { DashboardToolPages } from './DashboardToolPages';
import {
    type DashboardGroup,
    type DashboardItem,
    type DashboardLocation,
    dashboardLocation,
} from './navigationItems';

const ROW_CLASS =
    'flex h-11 w-full items-center gap-2.5 text-ink aria-[current=page]:font-semibold focus-camel';

export function DashboardMenuDialog({
    groups,
}: {
    readonly groups: readonly DashboardGroup[];
}) {
    const t = useTranslations('profile');
    const { openMobile, setOpenMobile } = useSidebar();
    const { isPending, label: signOutLabel, signOut } = useSignOut();
    const location = dashboardLocation(usePathname());
    return (
        <Dialog onOpenChange={setOpenMobile} open={openMobile}>
            <DialogContent className="max-h-[85svh] gap-2 overflow-y-auto px-5 pt-5 pb-3">
                <DialogTitle className="type-dashboard-section">
                    {t('shell.menu')}
                </DialogTitle>
                <DialogDescription className="sr-only">
                    {t('shell.menuDescription')}
                </DialogDescription>
                <nav aria-label={t('shell.profile')} className="text-sm">
                    {groups
                        .flatMap((group) => group.items)
                        .map((entry) => (
                            <MenuRow
                                entry={entry}
                                key={entry.href}
                                location={location}
                                onChoose={() => setOpenMobile(false)}
                            />
                        ))}
                    <Button
                        className={cn(
                            ROW_CLASS,
                            'justify-start rounded-none border-t border-line-faint px-0! font-normal hover:bg-transparent',
                        )}
                        disabled={isPending}
                        onClick={signOut}
                        type="button"
                        variant="ghost"
                    >
                        <LogOut aria-hidden className="size-4 text-ink-muted" />
                        {signOutLabel}
                    </Button>
                </nav>
            </DialogContent>
        </Dialog>
    );
}

function MenuRow({
    entry,
    location,
    onChoose,
}: {
    readonly entry: DashboardItem;
    readonly location: DashboardLocation | null;
    readonly onChoose: () => void;
}) {
    const t = useTranslations('profile');
    const label = t(`navigation.items.${entry.label}`);
    const isHere = location?.item.href === entry.href;
    const activePage = isHere ? (location.page?.href ?? null) : null;
    const hasPages = entry.pages('').length > 0;
    return (
        <Collapsible
            className="group/tool border-t border-line-faint first:border-t-0"
            defaultOpen={isHere}
        >
            <div className="flex items-center">
                <BlockableLink
                    aria-current={
                        isHere && activePage === null ? 'page' : undefined
                    }
                    className={ROW_CLASS}
                    href={entry.href}
                    onClick={onChoose}
                >
                    <entry.icon aria-hidden className="size-4 text-ink-muted" />
                    {label}
                    {entry.isOutside && (
                        <ArrowUpRight
                            aria-hidden
                            className="ml-auto size-3.75 text-ink-muted"
                        />
                    )}
                </BlockableLink>
                {hasPages && (
                    <CollapsibleTrigger asChild>
                        <Button
                            aria-label={t('shell.pagesOf', { tool: label })}
                            className="-mr-2 shrink-0 text-ink-muted"
                            size="icon-tap"
                            type="button"
                            variant="ghost"
                        >
                            <ChevronRight
                                aria-hidden
                                className="size-3.75 transition-transform group-data-[state=open]/tool:rotate-90 motion-reduce:transition-none"
                            />
                        </Button>
                    </CollapsibleTrigger>
                )}
            </div>
            {hasPages && (
                <CollapsibleContent className="pb-2">
                    <DashboardToolPages
                        activeHref={activePage}
                        className="ml-2"
                        linkClassName="h-10"
                        onChoose={onChoose}
                        tool={entry}
                    />
                </CollapsibleContent>
            )}
        </Collapsible>
    );
}
