'use client';

import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useContext, useId } from 'react';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { cn } from '~/lib/utilities';

import { NAV_ENTRY_ICONS } from './navEntryIcons';
import { NavEntryTile } from './NavEntryTile';
import { NavSelectionContext } from './navSelection';
import { type NavEntry, navEntryPages } from './siteNavigation';

export function NavMenuEntry({ entry }: { readonly entry: NavEntry }) {
    const t = useTranslations('navigation');
    const selection = useContext(NavSelectionContext);
    const paneId = useId();
    if (selection === null) return <NavEntryTile entry={entry} />;
    const isActive = selection.activeId === entry.id;
    const select = () => selection.select(entry.id);
    const Icon = NAV_ENTRY_ICONS[entry.id];
    return (
        <li className="contents" data-active={isActive} data-entry={entry.id}>
            <Button
                aria-controls={paneId}
                aria-expanded={isActive}
                className={cn(
                    'group/row col-start-1 mx-2.5 h-11.5 justify-start gap-3 rounded-xl px-3.5 text-sm',
                    'aria-expanded:bg-surface-high aria-expanded:text-ink',
                )}
                onClick={select}
                onFocus={select}
                onPointerEnter={select}
                type="button"
                variant="capsule"
            >
                <Icon
                    aria-hidden
                    className="size-4.5 shrink-0"
                    strokeWidth={1.6}
                />
                {t(entry.labelKey)}
                <ArrowRight
                    aria-hidden
                    className="ml-auto size-4 shrink-0 -translate-x-1.5 opacity-0 transition duration-200 group-aria-expanded/row:translate-x-0 group-aria-expanded/row:opacity-75"
                    strokeWidth={1.6}
                />
            </Button>
            <div
                className={cn(
                    'col-start-2 row-span-full row-start-1 min-w-0 px-6.5 py-4',
                    isActive
                        ? 'animate-in duration-300 ease-out fade-in slide-in-from-right-2'
                        : 'invisible',
                )}
                id={paneId}
            >
                <BlockableLink
                    className="inline-block rounded-sm font-serif text-2xl/tight text-ink focus-camel"
                    href={entry.href}
                >
                    {t(entry.labelKey)}
                </BlockableLink>
                <p className="mt-1.5 mb-3.5 text-sm text-ink-muted">
                    {t(entry.descriptionKey)}
                </p>
                <ul className="m-0 grid list-none grid-cols-3 gap-x-4 gap-y-1 p-0">
                    {navEntryPages(entry, selection.overview).map((page) => (
                        <li key={page.labelKey}>
                            <BlockableLink
                                className="inline-block rounded-sm py-0.5 text-sm text-ink-soft underline-offset-4 focus-camel hover:text-ink hover:underline"
                                href={page.href}
                            >
                                {t(page.labelKey)}
                            </BlockableLink>
                        </li>
                    ))}
                </ul>
            </div>
        </li>
    );
}
