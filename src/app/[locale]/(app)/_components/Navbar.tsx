'use client';

import { House, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense, useRef, useState } from 'react';

import { BlockableLink } from '~/components/NavigationBlocker';
import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
} from '~/components/ui/accordion';
import { Button } from '~/components/ui/button';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuList,
    NavigationMenuTrigger,
    NavigationMenuViewport,
} from '~/components/ui/navigation-menu';
import {
    Popover,
    PopoverAnchor,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { usePathname } from '~/lib/i18n/navigation';
import { siteContent } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import {
    DesktopMenuPanel,
    NAV_MENU_SCROLL_CLASS,
    PhoneMenuPanel,
} from './navigation/NavMenuPanels';
import { clickedLink, returnToSection } from './navigation/sectionClick';
import {
    HOME_SECTION_MENU,
    NAV_MENUS,
    navMenuForPath,
    type NavMenuId,
} from './navigation/siteNavigation';
import {
    type ActiveHomeNavItem,
    HomeNavTarget,
    useActiveHomeNavItem,
} from './useActiveHomeNavItem';
import { useHeaderHeightVariable } from './useHeaderHeightVariable';
import { useIntentPrefetch } from './useIntentPrefetch';
import { useSlidingIndicator } from './useSlidingIndicator';

type NavbarHighlight = HomeNavTarget | NavMenuId;

type NavMenuExtras = Readonly<Partial<Record<NavMenuId, ReactNode>>>;

const CLOSED_MENU = '';

const PHONE_MENU_ROW_CLASS = 'px-4 py-3 text-base font-medium text-ink';

interface NavbarProperties {
    readonly accountMenu: ReactNode;
    readonly menuExtras: NavMenuExtras;
}

export default function Navbar(properties: NavbarProperties) {
    const headerReference = useRef<HTMLElement>(null);
    useHeaderHeightVariable(headerReference);
    return (
        <header
            className={cn(
                'app-shell__navbar',
                'sticky inset-x-0 top-0 z-50 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-bottom-5 before:-z-1 before:bg-linear-to-b before:from-ground before:from-75% before:to-transparent',
            )}
            ref={headerReference}
        >
            <Suspense fallback={<NavbarView {...properties} pathname={null} />}>
                <NavbarAtPath {...properties} />
            </Suspense>
        </header>
    );
}

function NavbarAtPath(properties: NavbarProperties) {
    return <NavbarView {...properties} pathname={usePathname()} />;
}

function navbarHighlight(
    pathname: null | string,
    activeItem: ActiveHomeNavItem | null,
): NavbarHighlight | null {
    if (activeItem === null) {
        return pathname === null ? null : navMenuForPath(pathname);
    }
    return activeItem === HomeNavTarget.Top
        ? HomeNavTarget.Top
        : HOME_SECTION_MENU[activeItem];
}

function NavbarView({
    accountMenu,
    menuExtras,
    pathname,
}: NavbarProperties & { readonly pathname: null | string }) {
    const t = useTranslations('navigation');
    const homePrefetch = useIntentPrefetch();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [openMenu, setOpenMenu] = useState(CLOSED_MENU);
    const { activeItem, pin } = useActiveHomeNavItem(pathname === routes.home);
    const indicatorReference = useRef<HTMLSpanElement>(null);
    const itemReferences = useRef(new Map<NavbarHighlight, HTMLElement>());
    const highlight = navbarHighlight(pathname, activeItem);
    useSlidingIndicator(indicatorReference, itemReferences, highlight);
    const registerItem =
        (item: NavbarHighlight) => (element: HTMLElement | null) => {
            if (element === null) itemReferences.current.delete(item);
            else itemReferences.current.set(item, element);
        };

    return (
        <div className="flex justify-center px-4 pt-4.5 pb-3">
            <NavigationMenu
                aria-label={t('menu.main')}
                className="h-[calc(var(--bar-height)+2px)] w-full max-w-capsule [--bar-height:3.75rem]"
                delayDuration={80}
                onValueChange={setOpenMenu}
                value={openMenu}
            >
                <Popover
                    onOpenChange={setIsMobileMenuOpen}
                    open={isMobileMenuOpen}
                >
                    <PopoverAnchor asChild>
                        <div
                            className="absolute inset-x-0 top-0 grid overflow-hidden rounded-4xl border glass transition-colors duration-200 data-[open=true]:bg-ground"
                            data-open={openMenu !== CLOSED_MENU}
                            data-slot="navbar-shape"
                        >
                            <div className="pointer-events-none z-1 col-start-1 row-start-1 flex h-(--bar-height) items-center justify-between gap-1.5 px-2 *:pointer-events-auto">
                                <div className="relative flex items-center gap-0.5">
                                    <span
                                        aria-hidden
                                        className="pointer-events-none absolute top-0 left-0 rounded-full bg-surface-high opacity-0 transition-[transform,width,height,opacity] duration-300 ease-out motion-reduce:transition-none"
                                        ref={indicatorReference}
                                    />
                                    <span className="pr-1 pl-3 font-serif text-xl leading-none text-ink md:pr-2">
                                        {siteContent.manifest.shortName}
                                    </span>
                                    <NavigationMenuList className="hidden md:flex">
                                        {NAV_MENUS.map((item) => (
                                            <NavigationMenuItem
                                                key={item.id}
                                                value={item.id}
                                            >
                                                <NavigationMenuTrigger
                                                    aria-current={
                                                        highlight === item.id
                                                            ? 'location'
                                                            : undefined
                                                    }
                                                    ref={registerItem(item.id)}
                                                >
                                                    {t(item.labelKey)}
                                                </NavigationMenuTrigger>
                                                <NavigationMenuContent
                                                    onClick={(event) => {
                                                        const link =
                                                            clickedLink(event);
                                                        if (link === null)
                                                            return;
                                                        returnToSection(link);
                                                        setOpenMenu(
                                                            CLOSED_MENU,
                                                        );
                                                    }}
                                                >
                                                    <DesktopMenuPanel
                                                        extra={
                                                            menuExtras[item.id]
                                                        }
                                                        menu={item}
                                                    />
                                                </NavigationMenuContent>
                                            </NavigationMenuItem>
                                        ))}
                                    </NavigationMenuList>
                                </div>

                                <div
                                    className="flex items-center lg:gap-1"
                                    onFocus={() => setOpenMenu(CLOSED_MENU)}
                                >
                                    <Button
                                        asChild
                                        className="app-shell__home"
                                        size="icon-tap"
                                        variant="capsule"
                                    >
                                        <BlockableLink
                                            aria-current={
                                                activeItem === HomeNavTarget.Top
                                                    ? 'location'
                                                    : undefined
                                            }
                                            aria-label={t('menu.home')}
                                            href={routes.home}
                                            {...homePrefetch}
                                            onClick={() =>
                                                pin(HomeNavTarget.Top)
                                            }
                                        >
                                            <House
                                                aria-hidden
                                                strokeWidth={1.6}
                                            />
                                        </BlockableLink>
                                    </Button>
                                    {accountMenu}
                                    <PopoverTrigger asChild>
                                        <Button
                                            aria-label={t(
                                                isMobileMenuOpen
                                                    ? 'menu.close'
                                                    : 'menu.open',
                                            )}
                                            className="app-shell__menu-toggle md:hidden"
                                            size="icon-tap"
                                            type="button"
                                            variant="capsule"
                                        >
                                            {isMobileMenuOpen ? (
                                                <X
                                                    aria-hidden
                                                    strokeWidth={1.6}
                                                />
                                            ) : (
                                                <Menu
                                                    aria-hidden
                                                    strokeWidth={1.6}
                                                />
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        className={cn(
                                            'w-(--radix-popper-anchor-width) rounded-4xl border bg-ground p-2',
                                            NAV_MENU_SCROLL_CLASS,
                                        )}
                                        onClick={(event) => {
                                            const link = clickedLink(event);
                                            if (link === null) return;
                                            returnToSection(link);
                                            setIsMobileMenuOpen(false);
                                        }}
                                        onOpenAutoFocus={(event) =>
                                            event.preventDefault()
                                        }
                                        sideOffset={12}
                                    >
                                        <Accordion collapsible type="single">
                                            {NAV_MENUS.map((item) => (
                                                <AccordionItem
                                                    className="border-line"
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    <AccordionTrigger
                                                        className={cn(
                                                            PHONE_MENU_ROW_CLASS,
                                                            'hover:no-underline',
                                                        )}
                                                    >
                                                        {t(item.labelKey)}
                                                    </AccordionTrigger>
                                                    <PhoneMenuPanel
                                                        extra={
                                                            menuExtras[item.id]
                                                        }
                                                        menu={item}
                                                    />
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </PopoverContent>
                                </div>
                            </div>
                            <NavigationMenuViewport className="col-start-1 row-start-1 hidden md:block" />
                        </div>
                    </PopoverAnchor>
                </Popover>
            </NavigationMenu>
        </div>
    );
}
