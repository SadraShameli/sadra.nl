'use client';

import { type ReactNode, useState } from 'react';

import { AccordionContent } from '~/components/ui/accordion';
import { cn } from '~/lib/utilities';

import { NavMenuEntry } from './NavMenuEntry';
import { NavMenuLinkRow } from './NavMenuLinkRow';
import { NavSelectionContext } from './navSelection';
import { type NavMenu } from './siteNavigation';

export const NAV_MENU_SCROLL_CLASS =
    'max-h-[calc(100svh-7rem)] overflow-x-hidden overflow-y-auto';

const PANEL_CLASS = cn('min-h-55 border-t border-line', NAV_MENU_SCROLL_CLASS);

interface NavMenuPanelProperties {
    readonly extra: ReactNode;
    readonly menu: NavMenu;
}

export function DesktopMenuPanel({ extra, menu }: NavMenuPanelProperties) {
    if (menu.entries.some(({ links }) => links.length > 0))
        return <PagesPanel extra={extra} menu={menu} />;
    return (
        <div className={cn(PANEL_CLASS, 'grid')}>
            <ul className="m-0 grid list-none auto-rows-fr grid-cols-2 gap-1 p-2.5">
                {menu.entries.map((entry) => (
                    <NavMenuLinkRow entry={entry} key={entry.id} />
                ))}
            </ul>
        </div>
    );
}

export function PhoneMenuPanel({ extra, menu }: NavMenuPanelProperties) {
    return (
        <AccordionContent className="grid grid-cols-[1fr_1fr] gap-2 px-2">
            {menu.entries.map((entry) => (
                <NavMenuEntry entry={entry} key={entry.id} />
            ))}
            {extra}
        </AccordionContent>
    );
}

function PagesPanel({ extra, menu }: NavMenuPanelProperties) {
    const [activeId, setActiveId] = useState(menu.entries[0].id);
    return (
        <NavSelectionContext value={{ activeId, select: setActiveId }}>
            <div className={PANEL_CLASS}>
                <ul className="relative m-0 grid min-h-55 list-none grid-cols-[16.5rem_minmax(0,1fr)] grid-rows-[repeat(5,auto)_1fr] p-0 py-2.5 before:absolute before:inset-y-0 before:left-66 before:border-l before:border-line">
                    {menu.entries.map((entry) => (
                        <NavMenuEntry entry={entry} key={entry.id} />
                    ))}
                    {extra}
                </ul>
            </div>
        </NavSelectionContext>
    );
}
