'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense, useRef } from 'react';

import {
    activeSubnavHref,
    type NavigationKey,
    subnavHref,
    subnavItemKey,
    type SubnavLink,
    subnavLinkAttributes,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { BlockableLink } from '~/components/NavigationBlocker';
import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
} from '~/components/ui/navigation-menu';
import {
    scrollStripFadeClass,
    useScrollStrip,
} from '~/components/useScrollStrip';
import { usePathname } from '~/lib/i18n/navigation';
import { cn } from '~/lib/utilities';

import { PendingLinkLabel } from './PendingLinkLabel';
import { useIntentPrefetch } from './useIntentPrefetch';

const ACTIVE_ITEM_SELECTOR = '[aria-current="page"]';

export interface RouteSubnavItem extends SubnavLink {
    labelKey: NavigationKey;
}

interface RouteSubnavProperties {
    ariaLabel?: string;
    className?: string;
    items: readonly RouteSubnavItem[];
    query?: string;
}

export function RouteSubnavLayout({
    children,
    containerClassName,
    ...properties
}: RouteSubnavProperties & {
    readonly children: ReactNode;
    readonly containerClassName?: string;
}) {
    return (
        <div
            className={cn('[--app-subnav-height:4rem]', containerClassName)}
            data-slot="route-subnav-layout"
        >
            <div
                className="sticky top-(--app-header-height) z-40 flex h-(--app-subnav-height) justify-center px-4 pb-3 print:hidden"
                data-slot="route-subnav"
            >
                <Suspense
                    fallback={
                        <RouteSubnavBar {...properties} pathname={null} />
                    }
                >
                    <RouteSubnavAtPath {...properties} />
                </Suspense>
            </div>
            {children}
        </div>
    );
}

function RouteSubnavAtPath(properties: RouteSubnavProperties) {
    return <RouteSubnavBar {...properties} pathname={usePathname()} />;
}

function RouteSubnavBar({
    ariaLabel,
    className,
    items,
    pathname,
    query = '',
}: RouteSubnavProperties & { readonly pathname: null | string }) {
    const t = useTranslations('navigation');
    const listReference = useRef<HTMLUListElement>(null);
    const activeHref =
        pathname === null ? undefined : activeSubnavHref(pathname, items);
    const edges = useScrollStrip(listReference, {
        activeKey: activeHref,
        activeSelector: ACTIVE_ITEM_SELECTOR,
    });

    return (
        <NavigationMenu
            aria-label={ariaLabel ?? t('page.section')}
            className={cn(
                'max-w-capsule min-w-0 rounded-full border glass p-1.5',
                className,
            )}
            viewport={false}
        >
            <NavigationMenuList
                className={cn(
                    'relative scrollbar-none overflow-x-auto',
                    scrollStripFadeClass(edges),
                )}
                ref={listReference}
            >
                {items.map((item) => (
                    <SubnavEntry
                        activeHref={activeHref}
                        item={item}
                        key={subnavItemKey(item)}
                        query={query}
                    />
                ))}
            </NavigationMenuList>
        </NavigationMenu>
    );
}

function SubnavEntry({
    activeHref,
    item,
    query,
}: {
    activeHref: string | undefined;
    item: RouteSubnavItem;
    query: string;
}) {
    const intent = useIntentPrefetch();
    const t = useTranslations('navigation');
    return (
        <NavigationMenuItem className="shrink-0">
            <NavigationMenuLink
                {...subnavLinkAttributes(item, activeHref)}
                asChild
                className="aria-[current=page]:selected-option"
            >
                <BlockableLink
                    href={subnavHref(item, query)}
                    {...intent}
                    prefetch={item.prefetch ?? intent.prefetch}
                >
                    <PendingLinkLabel>{t(item.labelKey)}</PendingLinkLabel>
                </BlockableLink>
            </NavigationMenuLink>
        </NavigationMenuItem>
    );
}
