'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';

import { BlockableLink } from '~/components/NavigationBlocker';
import { AccordionContent } from '~/components/ui/accordion';
import { cn } from '~/lib/utilities';

import { NavMenuEntry } from './NavMenuEntry';
import { NavSelectionContext } from './navSelection';
import { type NavMenu } from './siteNavigation';

export const NAV_MENU_SCROLL_CLASS =
    'max-h-[calc(100svh-7rem)] overflow-x-hidden overflow-y-auto';

interface NavMenuPanelProperties {
    readonly extra: ReactNode;
    readonly menu: NavMenu;
}

export function DesktopMenuPanel({ extra, menu }: NavMenuPanelProperties) {
    const [activeId, setActiveId] = useState(menu.entries[0].id);
    return (
        <NavSelectionContext
            value={{ activeId, overview: menu.overview, select: setActiveId }}
        >
            <div className={cn('border-t border-line', NAV_MENU_SCROLL_CLASS)}>
                <ul className="relative m-0 grid list-none grid-cols-[16.5rem_minmax(0,1fr)] grid-rows-[repeat(5,auto)_1fr] p-0 py-2.5 before:absolute before:inset-y-0 before:left-66 before:border-l before:border-line">
                    {menu.entries.map((entry) => (
                        <NavMenuEntry entry={entry} key={entry.id} />
                    ))}
                    {extra}
                </ul>
            </div>
        </NavSelectionContext>
    );
}

export function PhoneMenuPanel({ extra, menu }: NavMenuPanelProperties) {
    const t = useTranslations('navigation');
    return (
        <AccordionContent className="flex flex-col gap-2 px-2">
            <div className="grid grid-cols-2 gap-2">
                {menu.entries.map((entry) => (
                    <NavMenuEntry entry={entry} key={entry.id} />
                ))}
                {extra}
            </div>
            {menu.overview === undefined ? null : (
                <BlockableLink
                    className="w-fit rounded-lg px-2 py-2.5 text-sm text-ink-nav focus-camel transition-colors hover:text-ink"
                    href={menu.overview.href}
                >
                    {t(menu.overview.labelKey)}
                </BlockableLink>
            )}
        </AccordionContent>
    );
}
