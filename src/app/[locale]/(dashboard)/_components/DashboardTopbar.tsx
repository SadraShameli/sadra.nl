'use client';

import { ArrowUpRight, Menu, PanelLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense } from 'react';

import { LanguagePicker } from '~/app/[locale]/(app)/_components/LanguagePicker';
import { ColorModeToggle } from '~/components/ColorModeToggle';
import { BlockableLink } from '~/components/NavigationBlocker';
import { useIsPageTitlePassed } from '~/components/pageTitleStore';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '~/components/ui/breadcrumb';
import { Button } from '~/components/ui/button';
import { useSidebar } from '~/components/ui/sidebar';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { usePathname } from '~/lib/i18n/navigation';
import { parseSameOriginRoute, routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { dashboardLocation } from './navigationItems';
import { usePublishedCrumb } from './pageCrumbStore';

interface Crumb {
    readonly href: AppRoute;
    readonly name: string;
}

export function DashboardTopbar() {
    const t = useTranslations('profile.shell');
    const { toggleSidebar } = useSidebar();
    return (
        <header className="app-dashboard__topbar sticky top-0 z-20 flex h-14 shrink-0 items-center border-b border-line bg-ground px-4 lg:h-12 lg:px-6 print:hidden">
            <div className="mx-auto flex w-full max-w-328 min-w-0 items-center gap-2">
                <Button
                    aria-label={t('openNavigation')}
                    className="-ml-2 size-10 text-ink-muted lg:hidden"
                    onClick={toggleSidebar}
                    size="icon"
                    type="button"
                    variant="capsule"
                >
                    <Menu aria-hidden />
                </Button>
                <Button
                    aria-label={t('toggleSidebar')}
                    className="-ml-2 hidden text-ink-muted lg:inline-flex"
                    onClick={toggleSidebar}
                    size="icon-sm"
                    type="button"
                    variant="capsule"
                >
                    <PanelLeft aria-hidden />
                </Button>
                <Suspense fallback={null}>
                    <DashboardCrumbs />
                </Suspense>
                <div className="ml-auto flex shrink-0 items-center gap-1">
                    <Button
                        asChild
                        className="size-10 p-0! text-ink-muted md:h-8 md:w-auto md:px-3!"
                        size="sm"
                        variant="capsule"
                    >
                        <BlockableLink
                            aria-label={t('viewSite')}
                            href={routes.home}
                        >
                            <span className="hidden md:inline">
                                {t('viewSite')}
                            </span>
                            <ArrowUpRight
                                aria-hidden
                                className="size-4 md:size-3.5"
                            />
                        </BlockableLink>
                    </Button>
                    <LanguagePicker className="h-10 text-ink-muted lg:h-8" />
                    <ColorModeToggle className="size-10 text-ink-muted lg:size-8" />
                </div>
            </div>
        </header>
    );
}

function CrumbTrail({
    current,
    parents,
}: {
    readonly current: string | undefined;
    readonly parents: readonly Crumb[];
}) {
    return (
        <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap gap-2 sm:gap-2">
                {parents.map((crumb, index) => (
                    <ParentCrumb
                        crumb={crumb}
                        isFirst={index === 0}
                        key={crumb.name}
                    />
                ))}
                {current !== undefined && (
                    <CurrentCrumb hasParents={parents.length > 0}>
                        {current}
                    </CurrentCrumb>
                )}
            </BreadcrumbList>
        </Breadcrumb>
    );
}

function CurrentCrumb({
    children,
    hasParents,
}: {
    readonly children: ReactNode;
    readonly hasParents: boolean;
}) {
    const visibility = cn(
        'transition-opacity duration-150 motion-reduce:transition-none',
        !useIsPageTitlePassed() && 'opacity-0',
    );
    return (
        <>
            {hasParents && (
                <BreadcrumbSeparator
                    className={cn('hidden lg:block', visibility)}
                />
            )}
            <BreadcrumbItem className={cn('min-w-0', visibility)}>
                <BreadcrumbPage className="truncate font-medium">
                    {children}
                </BreadcrumbPage>
            </BreadcrumbItem>
        </>
    );
}

function DashboardCrumbs() {
    const t = useTranslations('profile');
    const navigation = useTranslations('navigation');
    const location = dashboardLocation(usePathname());
    const published = usePublishedCrumb();
    if (location === null)
        return <CrumbTrail current={published?.name} parents={[]} />;
    const { isDetail, item, page } = location;
    const listed: readonly Crumb[] = [
        { href: item.href, name: t(`navigation.items.${item.label}`) },
        ...(page === null
            ? []
            : [
                  {
                      href: parseSameOriginRoute(page.href),
                      name: navigation(page.labelKey),
                  },
              ]),
        ...(published?.parent == null ? [] : [published.parent]),
    ];
    const isItemShown = isDetail || published !== null;
    return (
        <CrumbTrail
            current={isItemShown ? published?.name : listed.at(-1)?.name}
            parents={isItemShown ? listed : listed.slice(0, -1)}
        />
    );
}

function ParentCrumb({
    crumb,
    isFirst,
}: {
    readonly crumb: Crumb;
    readonly isFirst: boolean;
}) {
    return (
        <>
            {!isFirst && <BreadcrumbSeparator className="hidden lg:block" />}
            <BreadcrumbItem className="hidden shrink-0 lg:inline-flex">
                <BreadcrumbLink asChild>
                    <BlockableLink href={crumb.href}>
                        {crumb.name}
                    </BlockableLink>
                </BreadcrumbLink>
            </BreadcrumbItem>
        </>
    );
}
