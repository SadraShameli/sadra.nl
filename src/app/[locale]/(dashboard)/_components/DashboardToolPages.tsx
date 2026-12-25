'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { PendingLinkLabel } from '~/app/[locale]/(app)/_components/PendingLinkLabel';
import { subnavHref } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { useIntentPrefetch } from '~/app/[locale]/(app)/_components/useIntentPrefetch';
import { BlockableLink } from '~/components/NavigationBlocker';
import {
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '~/components/ui/sidebar';
import { cn } from '~/lib/utilities';

import { useCalculatorQuery } from './calculatorQuery';
import { type DashboardItem, type DashboardPageLink } from './navigationItems';

export const NAVIGATION_TEXT_CLASS =
    'text-ink-muted hover:text-ink data-[active=true]:font-medium data-[active=true]:text-ink dark:text-ink/65 dark:hover:text-ink dark:data-[active=true]:text-ink';

export function DashboardToolPages({
    activeHref,
    className,
    linkClassName,
    onChoose,
    tool,
}: {
    readonly activeHref: null | string;
    readonly className?: string;
    readonly linkClassName?: string;
    readonly onChoose?: () => void;
    readonly tool: DashboardItem;
}) {
    const query = useCalculatorQuery();
    return (
        <SidebarMenuSub className={cn('mr-0 gap-0 pr-0', className)}>
            {tool.pages(query).map((page) => (
                <ToolPageLink
                    className={linkClassName}
                    isActive={page.href === activeHref}
                    key={page.href}
                    onChoose={onChoose}
                    page={page}
                />
            ))}
        </SidebarMenuSub>
    );
}

function ToolPageLink({
    className,
    isActive,
    onChoose,
    page,
}: {
    readonly className?: string;
    readonly isActive: boolean;
    readonly onChoose?: () => void;
    readonly page: DashboardPageLink;
}) {
    const t = useTranslations('navigation');
    const intent = useIntentPrefetch();
    const row = useRef<HTMLLIElement>(null);
    useEffect(() => {
        if (isActive) row.current?.scrollIntoView({ block: 'nearest' });
    }, [isActive]);
    return (
        <SidebarMenuSubItem ref={row}>
            <SidebarMenuSubButton
                asChild
                className={cn('h-7.5', NAVIGATION_TEXT_CLASS, className)}
                isActive={isActive}
            >
                <BlockableLink
                    aria-current={isActive ? 'page' : undefined}
                    href={subnavHref(page, '')}
                    {...intent}
                    onClick={onChoose}
                    prefetch={page.prefetch ?? intent.prefetch}
                >
                    <PendingLinkLabel>{t(page.labelKey)}</PendingLinkLabel>
                </BlockableLink>
            </SidebarMenuSubButton>
        </SidebarMenuSubItem>
    );
}
