'use client';

import { ArrowUpRight, Menu, PanelLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense } from 'react';

import { LanguagePicker } from '~/app/[locale]/(app)/_components/LanguagePicker';
import { ColorModeToggle } from '~/components/ColorModeToggle';
import { BlockableLink } from '~/components/NavigationBlocker';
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
import { SkeletonText } from '~/components/ui/skeleton';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { usePathname } from '~/lib/i18n/navigation';
import { parseSameOriginRoute, routes } from '~/lib/site/routes';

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

function CurrentCrumb({ children }: { readonly children: ReactNode }) {
    return (
        <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate font-medium">
                {children}
            </BreadcrumbPage>
        </BreadcrumbItem>
    );
}

function DashboardCrumbs() {
    const t = useTranslations('profile');
    const navigation = useTranslations('navigation');
    const location = dashboardLocation(usePathname());
    const published = usePublishedCrumb();
    if (location === null)
        return (
            <Breadcrumb className="min-w-0">
                <BreadcrumbList className="flex-nowrap">
                    <CurrentCrumb>
                        {published?.name ?? t('shell.profile')}
                    </CurrentCrumb>
                </BreadcrumbList>
            </Breadcrumb>
        );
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
    const parents = isItemShown ? listed : listed.slice(0, -1);
    return (
        <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap gap-2 sm:gap-2">
                {parents.map((crumb) => (
                    <ParentCrumb crumb={crumb} key={crumb.name} />
                ))}
                <CurrentCrumb>
                    {isItemShown
                        ? (published?.name ?? (
                              <>
                                  <span className="sr-only">
                                      {t('shell.loadingName')}
                                  </span>
                                  <SkeletonText className="w-24" />
                              </>
                          ))
                        : listed.at(-1)?.name}
                </CurrentCrumb>
            </BreadcrumbList>
        </Breadcrumb>
    );
}

function ParentCrumb({ crumb }: { readonly crumb: Crumb }) {
    return (
        <>
            <BreadcrumbItem className="hidden shrink-0 lg:inline-flex">
                <BreadcrumbLink asChild>
                    <BlockableLink href={crumb.href}>
                        {crumb.name}
                    </BlockableLink>
                </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden lg:block" />
        </>
    );
}
