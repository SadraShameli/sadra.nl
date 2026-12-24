'use client';

import { ArrowUpRight, Menu, PanelLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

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
import { usePathname } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

import { dashboardLocation } from './navigationItems';

export function DashboardTopbar() {
    const t = useTranslations('profile');
    const { toggleSidebar } = useSidebar();
    return (
        <header className="app-dashboard__topbar sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-ground px-4 lg:h-12 lg:pr-5 print:hidden">
            <Button
                aria-label={t('shell.openNavigation')}
                className="-ml-2 text-ink-muted lg:hidden"
                onClick={toggleSidebar}
                size="icon"
                type="button"
                variant="capsule"
            >
                <Menu aria-hidden />
            </Button>
            <Button
                aria-label={t('shell.toggleSidebar')}
                className="hidden text-ink-muted lg:inline-flex"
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
                    className="text-ink-muted"
                    size="sm"
                    variant="capsule"
                >
                    <BlockableLink href={routes.home}>
                        {t('shell.viewSite')}
                        <ArrowUpRight aria-hidden className="size-3.5" />
                    </BlockableLink>
                </Button>
                <LanguagePicker className="h-9 text-ink-muted lg:h-8" />
                <ColorModeToggle className="size-9 text-ink-muted lg:size-8" />
            </div>
        </header>
    );
}

function DashboardCrumbs() {
    const t = useTranslations('profile');
    const navigation = useTranslations('navigation');
    const location = dashboardLocation(usePathname());
    const itemLabel = t(
        location === null
            ? 'shell.profile'
            : `navigation.items.${location.item.label}`,
    );
    const pageLabel =
        location?.page == null ? itemLabel : navigation(location.page.labelKey);
    return (
        <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap gap-2 sm:gap-2">
                {location?.page != null && (
                    <>
                        <BreadcrumbItem className="hidden lg:inline-flex">
                            <BreadcrumbLink asChild>
                                <BlockableLink href={location.item.href}>
                                    {itemLabel}
                                </BlockableLink>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className="hidden lg:block" />
                    </>
                )}
                <BreadcrumbItem className="min-w-0">
                    <BreadcrumbPage className="truncate font-medium">
                        {pageLabel}
                    </BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
    );
}
