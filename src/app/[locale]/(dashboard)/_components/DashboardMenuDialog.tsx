'use client';

import { ChevronRight, LogOut, Search } from 'lucide-react';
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import { useSidebar } from '~/components/ui/sidebar';
import { useSignOut } from '~/lib/auth/useSignOut';
import { usePathname } from '~/lib/i18n/navigation';

import { DashboardToolPages } from './DashboardToolPages';
import {
    type DashboardGroup,
    DashboardGroupId,
    type DashboardItem,
    type DashboardLocation,
    dashboardLocation,
} from './navigationItems';
import { VisitorButtons } from './VisitorButtons';
import { VisitorLock } from './VisitorLock';

const ROW_CLASS =
    'flex h-11 w-full items-center gap-2.5 rounded-md text-ink aria-[current=page]:font-semibold';

export function DashboardMenuDialog({
    groups,
    isVisitor,
    onSearch,
}: {
    readonly groups: readonly DashboardGroup[];
    readonly isVisitor: boolean;
    readonly onSearch: () => void;
}) {
    const t = useTranslations('profile');
    const { openMobile, setOpenMobile } = useSidebar();
    const { isPending, label: signOutLabel, signOut } = useSignOut();
    const location = dashboardLocation(usePathname());
    return (
        <Dialog onOpenChange={setOpenMobile} open={openMobile}>
            <DialogContent className="max-h-[85svh] [--dialog-gap:--spacing(3)] [--dialog-pad:--spacing(5)]">
                <DialogHeader>
                    <DialogTitle>{t('shell.menu')}</DialogTitle>
                    <DialogDescription className="sr-only">
                        {t('shell.menuDescription')}
                    </DialogDescription>
                    <Button
                        className="mt-2 h-10 w-full justify-start px-3! font-normal text-ink-muted"
                        onClick={() => {
                            setOpenMobile(false);
                            onSearch();
                        }}
                        type="button"
                        variant="outline"
                    >
                        <Search aria-hidden />
                        {t('search.title')}
                    </Button>
                </DialogHeader>
                <nav aria-label={t('shell.profile')} className="text-sm">
                    {groups.map((group) => (
                        <section
                            aria-label={t(`navigation.groups.${group.id}`)}
                            className="not-first:mt-3"
                            key={group.id}
                        >
                            {group.id !== DashboardGroupId.Workspace && (
                                <p
                                    aria-hidden
                                    className="m-0 pb-1 text-xs font-medium text-ink-muted"
                                >
                                    {t(`navigation.groups.${group.id}`)}
                                </p>
                            )}
                            <div>
                                {group.items
                                    .filter(
                                        (entry) =>
                                            !isVisitor ||
                                            !entry.isInAccountMenu,
                                    )
                                    .map((entry) => (
                                        <MenuRow
                                            entry={entry}
                                            key={entry.href}
                                            location={location}
                                            onChoose={() =>
                                                setOpenMobile(false)
                                            }
                                        />
                                    ))}
                            </div>
                        </section>
                    ))}
                </nav>
                <DialogFooter>
                    {isVisitor ? (
                        <VisitorButtons onChoose={() => setOpenMobile(false)} />
                    ) : (
                        <Button
                            className="w-full"
                            disabled={isPending}
                            onClick={signOut}
                            type="button"
                            variant="outline"
                        >
                            <LogOut aria-hidden />
                            {signOutLabel}
                        </Button>
                    )}
                </DialogFooter>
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
                    <VisitorLock href={entry.href} />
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
