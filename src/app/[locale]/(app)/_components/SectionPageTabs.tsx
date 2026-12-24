'use client';

import { useTranslations } from 'next-intl';
import { Suspense, useRef } from 'react';

import {
    activeSubnavGroup,
    subnavHref,
    type SubnavLink,
    type SubnavPage,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { BlockableLink } from '~/components/NavigationBlocker';
import { TABS_LIST_CLASS, TABS_TRIGGER_CLASS } from '~/components/ui/tabs';
import { useIsClient } from '~/components/useIsClient';
import {
    scrollStripFadeClass,
    useScrollStrip,
} from '~/components/useScrollStrip';
import { usePathname } from '~/lib/i18n/navigation';
import { sameOriginRoute } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { PendingLinkLabel } from './PendingLinkLabel';
import { useIntentPrefetch } from './useIntentPrefetch';

const ACTIVE_PAGE_SELECTOR = '[aria-current="page"]';

interface SectionPageTabsProperties {
    readonly items: readonly SubnavLink[];
    readonly label: string;
}

export function SectionPageTabs(properties: SectionPageTabsProperties) {
    return (
        <Suspense fallback={null}>
            <SectionPageTabsAtPath {...properties} />
        </Suspense>
    );
}

function PageTab({
    isClient,
    page,
    pathname,
}: {
    isClient: boolean;
    page: SubnavPage;
    pathname: string;
}) {
    const intent = useIntentPrefetch();
    const t = useTranslations('navigation');
    return (
        <BlockableLink
            aria-current={page.href === pathname ? 'page' : undefined}
            className={cn(
                TABS_TRIGGER_CLASS,
                'aria-[current=page]:selected-option',
            )}
            href={
                isClient ? subnavHref(page, '') : sameOriginRoute(page.href, '')
            }
            {...intent}
            prefetch={page.prefetch ?? intent.prefetch}
        >
            <PendingLinkLabel>{t(page.labelKey)}</PendingLinkLabel>
        </BlockableLink>
    );
}

function SectionPageTabsAtPath({ items, label }: SectionPageTabsProperties) {
    const pathname = usePathname();
    const isClient = useIsClient();
    const stripReference = useRef<HTMLElement>(null);
    const edges = useScrollStrip(stripReference, {
        activeKey: pathname,
        activeSelector: ACTIVE_PAGE_SELECTOR,
    });
    const pages = activeSubnavGroup(pathname, items)?.pages;
    if (pages === undefined) return null;
    return (
        <nav
            aria-label={label}
            className={cn(
                'relative -mx-1 max-w-full scrollbar-none overflow-x-auto px-1 pb-1',
                scrollStripFadeClass(edges),
            )}
            ref={stripReference}
        >
            <div className={cn(TABS_LIST_CLASS, 'inline-flex w-max')}>
                {pages.map((page) => (
                    <PageTab
                        isClient={isClient}
                        key={page.href}
                        page={page}
                        pathname={pathname}
                    />
                ))}
            </div>
        </nav>
    );
}
