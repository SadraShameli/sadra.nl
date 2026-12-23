'use client';

import { ArrowUpRight, Menu, PanelLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';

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
import { routes } from '~/lib/site/routes';

import { dashboardPageLabel } from './navigationItems';

export function DashboardTopbar() {
    const { toggleSidebar } = useSidebar();
    const pathname = usePathname();
    return (
        <header className="app-dashboard__topbar sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-ground px-4 lg:h-12 lg:pr-5 print:hidden">
            <Button
                aria-label="Open navigation"
                className="-ml-2 text-ink-muted lg:hidden"
                onClick={toggleSidebar}
                size="icon"
                type="button"
                variant="capsule"
            >
                <Menu aria-hidden />
            </Button>
            <Button
                aria-label="Toggle sidebar"
                className="hidden text-ink-muted lg:inline-flex"
                onClick={toggleSidebar}
                size="icon-sm"
                type="button"
                variant="capsule"
            >
                <PanelLeft aria-hidden />
            </Button>
            <Breadcrumb>
                <BreadcrumbList className="flex-nowrap gap-2 sm:gap-2">
                    <BreadcrumbItem className="hidden lg:inline-flex">
                        <BreadcrumbLink asChild>
                            <BlockableLink href={routes.profile.index}>
                                Profile
                            </BlockableLink>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden lg:block" />
                    <BreadcrumbItem>
                        <BreadcrumbPage className="font-medium">
                            {dashboardPageLabel(pathname)}
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <div className="ml-auto flex items-center gap-1">
                <Button
                    asChild
                    className="text-ink-muted"
                    size="sm"
                    variant="capsule"
                >
                    <BlockableLink href={routes.home}>
                        View site
                        <ArrowUpRight aria-hidden className="size-3.5" />
                    </BlockableLink>
                </Button>
                <ColorModeToggle className="size-9 text-ink-muted lg:size-8" />
            </div>
        </header>
    );
}
